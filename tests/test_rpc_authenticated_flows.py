import os
import sqlite3
import time
from datetime import date, timedelta
from pathlib import Path
from urllib.parse import urlparse

import pytest
import requests

CORRUPTED_OPENAI_KEY_CIPHERTEXT = "invalid-token-format"
CORRUPTED_OPENAI_KEY_LAST4 = "9999"


@pytest.fixture(scope="session")
def base_url() -> str:
    configured = os.environ.get("ZCVIOS_TEST_BASE_URL", "").strip()
    assert configured, (
        "ZCVIOS_TEST_BASE_URL is required for authenticated integration tests. "
        "npm test does not start the local app runtime. "
        "Start ZCVIOS locally first, then run for example: "
        "ZCVIOS_TEST_BASE_URL=http://127.0.0.1:3000 "
        "ZCVIOS_TEST_DATABASE_PATH=./tmp/zcvios-integration.sqlite npm test"
    )

    parsed = urlparse(configured)
    assert parsed.scheme in ("http", "https") and parsed.netloc, (
        "ZCVIOS_TEST_BASE_URL must be a full http(s) URL, for example "
        "http://127.0.0.1:3000"
    )

    value = configured.rstrip("/")
    try:
        probe_response = requests.get(f"{value}/auth/csrf", timeout=5)
    except requests.RequestException as error:
        pytest.fail(
            f"ZCVIOS_TEST_BASE_URL is not reachable: {value}. "
            "Start ZCVIOS locally first; this integration harness does not start the app server. "
            f"Underlying error: {error}",
            pytrace=False,
        )

    assert probe_response.status_code == 200, (
        f"ZCVIOS_TEST_BASE_URL is reachable but did not expose the expected auth route: {value}. "
        f"Expected HTTP 200 from /auth/csrf, received {probe_response.status_code}."
    )
    return value


@pytest.fixture()
def auth_client(base_url: str) -> requests.Session:
    return login_session(base_url, "demo@zcvios.local", "DemoPass123!")


def login_session(base_url: str, email: str, password: str) -> requests.Session:
    session = requests.Session()

    csrf_response = session.get(f"{base_url}/auth/csrf", timeout=20)
    assert csrf_response.status_code == 200
    csrf_token = csrf_response.json().get("csrfToken")
    assert csrf_token

    callback_response = session.post(
        f"{base_url}/auth/callback/credentials",
        data={
            "csrfToken": csrf_token,
            "email": email,
            "password": password,
            "json": "true",
            "redirect": "false",
            "callbackUrl": f"{base_url}/dashboard",
        },
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        timeout=20,
        allow_redirects=False,
    )
    assert callback_response.status_code in (200, 302)

    session_response = session.get(f"{base_url}/auth/session", timeout=20)
    assert session_response.status_code == 200
    session_payload = session_response.json()
    assert session_payload.get("user", {}).get("email") == email

    return session


def _test_database_path() -> Path:
    configured_path = os.environ.get("ZCVIOS_TEST_DATABASE_PATH")
    assert configured_path, (
        "ZCVIOS_TEST_DATABASE_PATH is required for tests that deliberately modify stored data. "
        "Point it at the same disposable SQLite database used by the running test application."
    )

    path = Path(configured_path).expanduser()
    path = path.resolve() if path.is_absolute() else (Path.cwd() / path).resolve()
    repository_dev_db = (Path(__file__).resolve().parents[1] / "dev.db").resolve()

    assert path != repository_dev_db, "Refusing to modify the repository development database."
    assert path.exists(), f"Configured test database does not exist: {path}"
    return path


def _set_openai_key_ciphertext(email: str, ciphertext: str | None, last4: str | None):
    with sqlite3.connect(_test_database_path()) as connection:
        cursor = connection.execute(
            'UPDATE "User" SET "openAiApiKeyEncrypted" = ?, "openAiKeyLast4" = ? WHERE "email" = ?',
            (ciphertext, last4, email),
        )
        connection.commit()
    assert cursor.rowcount == 1, f"Expected test user {email} to exist before corrupting stored API key"


def _latest_weekly_plan_status(email: str) -> tuple[str, bool]:
    with sqlite3.connect(_test_database_path()) as connection:
        row = connection.execute(
            '''
            SELECT plan."growthStatus", plan."leverChangeRecommended"
            FROM "WeeklyPlan" AS plan
            JOIN "User" AS user ON user."id" = plan."userId"
            WHERE user."email" = ?
            ORDER BY plan."weekStart" DESC
            LIMIT 1
            ''',
            (email,),
        ).fetchone()

    assert row is not None, f"Expected a weekly plan for {email}"
    return str(row[0]), bool(row[1])


def test_authenticated_session_is_available(base_url: str, auth_client: requests.Session):
    response = auth_client.get(f"{base_url}/auth/session", timeout=20)
    assert response.status_code == 200
    data = response.json()
    assert data["user"]["email"] == "demo@zcvios.local"


def test_authenticated_mission_and_weekly_review(base_url: str, auth_client: requests.Session):
    mission_response = auth_client.get(f"{base_url}/rpc/mission", timeout=20)
    assert mission_response.status_code == 200
    mission_data = mission_response.json()
    assert "mission" in mission_data
    assert "lever" in mission_data["mission"]
    assert mission_data.get("inactivityLevel", 0) >= 0

    review_response = auth_client.get(f"{base_url}/rpc/reports/weekly-review", timeout=20)
    assert review_response.status_code == 200
    review_data = review_response.json()
    assert "report" in review_data
    assert "overrideHistory" in review_data


def test_authenticated_revenue_save_with_signals(base_url: str, auth_client: requests.Session):
    response = auth_client.post(
        f"{base_url}/rpc/revenue",
        json={
            "weekStart": date.today().isoformat(),
            "revenue": 2345,
            "note": "pytest-authenticated-revenue",
            "trafficSessions": 140,
            "leadsGenerated": 16,
            "closedSales": 4,
            "churnedCustomers": 1,
            "grossMarginPct": 36,
        },
        timeout=20,
    )
    assert response.status_code == 200
    data = response.json()
    assert data["ok"] is True
    assert "strategy" in data
    assert data["signals"]["trafficSessions"] == 140


def test_asset_build_counts_as_focused_execution_yield(base_url: str):
    email = f"qa.asset-build-yield.{int(time.time())}@zcvios.local"
    password = "AssetBuildYieldPass123!"
    session: requests.Session | None = None

    try:
        register_response = requests.post(
            f"{base_url}/rpc/register",
            json={"name": "QA Asset Build Yield", "email": email, "password": password},
            timeout=20,
        )
        assert register_response.status_code == 200

        session = login_session(base_url, email, password)
        today = date.today().isoformat()

        log_response = session.post(
            f"{base_url}/rpc/logs",
            json={
                "date": today,
                "minutes": 60,
                "category": "ASSET_BUILD",
                "completed": True,
                "note": "pytest-focused-asset-build",
            },
            timeout=20,
        )
        assert log_response.status_code == 200

        revenue_response = session.post(
            f"{base_url}/rpc/revenue",
            json={
                "weekStart": today,
                "revenue": 120,
                "note": "pytest-focused-asset-build",
            },
            timeout=20,
        )
        assert revenue_response.status_code == 200

        report_response = session.get(f"{base_url}/rpc/reports/weekly", timeout=20)
        assert report_response.status_code == 200
        report = report_response.json()
        assert report["focusedEhr"] == 120
        assert report["totalEhr"] == 120
        assert "leverEhr" not in report
    finally:
        if session is not None:
            try:
                session.delete(
                    f"{base_url}/rpc/data-delete",
                    json={"confirmation": "DELETE"},
                    timeout=20,
                )
            except requests.RequestException:
                # Account deletion is best-effort teardown and must not hide the test result.
                pass
            finally:
                session.close()


def test_zero_hour_revenue_history_keeps_strategy_slope_neutral(base_url: str):
    email = f"qa.zero-hour-slope.{int(time.time())}@zcvios.local"
    password = "ZeroHourSlopePass123!"
    session: requests.Session | None = None

    try:
        register_response = requests.post(
            f"{base_url}/rpc/register",
            json={"name": "QA Zero Hour Slope", "email": email, "password": password},
            timeout=20,
        )
        assert register_response.status_code == 200

        session = login_session(base_url, email, password)
        current_week = date.today()
        previous_week = current_week - timedelta(days=7)

        for week_start, revenue in ((previous_week, 60), (current_week, 120)):
            response = session.post(
                f"{base_url}/rpc/revenue",
                json={
                    "weekStart": week_start.isoformat(),
                    "revenue": revenue,
                    "note": "pytest-zero-hour-slope",
                },
                timeout=20,
            )
            assert response.status_code == 200
            assert response.json().get("ok") is True

        growth_status, lever_change_recommended = _latest_weekly_plan_status(email)
        assert growth_status == "below_target"
        assert lever_change_recommended is False
    finally:
        if session is not None:
            try:
                session.delete(
                    f"{base_url}/rpc/data-delete",
                    json={"confirmation": "DELETE"},
                    timeout=20,
                )
            except requests.RequestException:
                # Account deletion is best-effort teardown and must not hide the test result.
                pass
            finally:
                session.close()


def test_historical_focused_logs_included_in_strategy_slope(base_url: str):
    email = f"qa.history-slope.{int(time.time())}@zcvios.local"
    password = "HistorySlopePass123!"
    session: requests.Session | None = None

    try:
        register_response = requests.post(
            f"{base_url}/rpc/register",
            json={"name": "QA History Slope", "email": email, "password": password},
            timeout=20,
        )
        assert register_response.status_code == 200

        session = login_session(base_url, email, password)
        current_week = date.today()
        previous_week = current_week - timedelta(days=7)

        # Previous week: 60 min ASSET_BUILD + 60 revenue → EHR ~60
        log_response = session.post(
            f"{base_url}/rpc/logs",
            json={
                "date": previous_week.isoformat(),
                "minutes": 60,
                "category": "ASSET_BUILD",
                "completed": True,
                "note": "pytest-history-slope-prev",
            },
            timeout=20,
        )
        assert log_response.status_code == 200

        revenue_response = session.post(
            f"{base_url}/rpc/revenue",
            json={
                "weekStart": previous_week.isoformat(),
                "revenue": 60,
                "note": "pytest-history-slope-prev",
            },
            timeout=20,
        )
        assert revenue_response.status_code == 200
        assert revenue_response.json().get("ok") is True

        # Current week: 60 min ASSET_BUILD + 120 revenue → EHR ~120
        log_response = session.post(
            f"{base_url}/rpc/logs",
            json={
                "date": current_week.isoformat(),
                "minutes": 60,
                "category": "ASSET_BUILD",
                "completed": True,
                "note": "pytest-history-slope-curr",
            },
            timeout=20,
        )
        assert log_response.status_code == 200

        revenue_response = session.post(
            f"{base_url}/rpc/revenue",
            json={
                "weekStart": current_week.isoformat(),
                "revenue": 120,
                "note": "pytest-history-slope-curr",
            },
            timeout=20,
        )
        assert revenue_response.status_code == 200
        assert revenue_response.json().get("ok") is True

        # Positive slope from EHR 60 → 120 must yield above_target, not neutral.
        growth_status, _ = _latest_weekly_plan_status(email)
        assert growth_status == "above_target"
    finally:
        if session is not None:
            try:
                session.delete(
                    f"{base_url}/rpc/data-delete",
                    json={"confirmation": "DELETE"},
                    timeout=20,
                )
            except requests.RequestException:
                # Account deletion is best-effort teardown and must not hide the test result.
                pass
            finally:
                session.close()


def test_corrupted_openai_key_falls_back_without_breaking_core_routes(base_url: str):
    email = f"qa.corrupt-key.{int(time.time())}@zcvios.local"
    password = "CorruptKeyPass123!"
    session: requests.Session | None = None

    try:
        register_response = requests.post(
            f"{base_url}/rpc/register",
            json={"name": "QA Corrupt Key", "email": email, "password": password},
            timeout=20,
        )
        assert register_response.status_code == 200

        session = login_session(base_url, email, password)
        _set_openai_key_ciphertext(email, CORRUPTED_OPENAI_KEY_CIPHERTEXT, CORRUPTED_OPENAI_KEY_LAST4)

        mission_response = session.get(f"{base_url}/rpc/mission", timeout=20)
        assert mission_response.status_code == 200
        mission_data = mission_response.json()
        assert "mission" in mission_data

        regenerate_response = session.post(f"{base_url}/rpc/mission", timeout=20)
        assert regenerate_response.status_code == 200
        assert "mission" in regenerate_response.json()

        revenue_response = session.post(
            f"{base_url}/rpc/revenue",
            json={
                "weekStart": date.today().isoformat(),
                "revenue": 3210,
                "note": "pytest-corrupt-openai-key",
                "trafficSessions": 90,
                "leadsGenerated": 10,
                "closedSales": 3,
                "churnedCustomers": 0,
                "grossMarginPct": 42,
            },
            timeout=20,
        )
        assert revenue_response.status_code == 200
        revenue_data = revenue_response.json()
        assert revenue_data["ok"] is True
        assert revenue_data["signals"]["trafficSessions"] == 90
    finally:
        if session is not None:
            try:
                session.delete(
                    f"{base_url}/rpc/data-delete",
                    json={"confirmation": "DELETE"},
                    timeout=20,
                )
            except requests.RequestException:
                pass
            finally:
                session.close()


def test_future_dated_log_is_rejected(base_url: str, auth_client: requests.Session):
    future_date = (date.today() + timedelta(days=2)).isoformat()
    response = auth_client.post(
        f"{base_url}/rpc/logs",
        json={
            "date": future_date,
            "minutes": 45,
            "category": "LEVER",
            "completed": True,
            "note": "future-date-should-fail",
        },
        timeout=20,
    )
    assert response.status_code == 400
    assert "Future dates are not allowed" in response.json().get("error", "")


def test_data_export_and_delete_account_flow(base_url: str):
    email = f"qa.privacy.{int(time.time())}@zcvios.local"
    password = "PrivacyPass123!"

    register_response = requests.post(
        f"{base_url}/rpc/register",
        json={"name": "QA Privacy", "email": email, "password": password},
        timeout=20,
    )
    assert register_response.status_code == 200

    session = login_session(base_url, email, password)

    export_response = session.get(f"{base_url}/rpc/data-export", timeout=20)
    assert export_response.status_code == 200
    export_payload = export_response.json()
    assert export_payload.get("policy") == "We do not sell your data."
    assert export_payload.get("data", {}).get("user", {}).get("email") == email

    delete_response = session.delete(
        f"{base_url}/rpc/data-delete",
        json={"confirmation": "DELETE"},
        timeout=20,
    )
    assert delete_response.status_code == 200
    assert delete_response.json().get("ok") is True

    deleted_session = requests.Session()
    csrf = deleted_session.get(f"{base_url}/auth/csrf", timeout=20).json().get("csrfToken")
    assert csrf
    login_after_delete = deleted_session.post(
        f"{base_url}/auth/callback/credentials",
        data={
            "csrfToken": csrf,
            "email": email,
            "password": password,
            "json": "true",
            "redirect": "false",
            "callbackUrl": f"{base_url}/dashboard",
        },
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        timeout=20,
        allow_redirects=False,
    )
    assert login_after_delete.status_code in (200, 302, 401)
    session_payload = deleted_session.get(f"{base_url}/auth/session", timeout=20).json()
    assert not session_payload.get("user")
