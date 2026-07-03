import os
import time
from datetime import date

import pytest
import requests


@pytest.fixture(scope="session")
def base_url() -> str:
    value = os.environ.get("REACT_APP_BACKEND_URL", "http://localhost:3000")
    return value.rstrip("/")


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
    assert session_response.json().get("user", {}).get("email") == email

    return session


def test_weekly_report_distinguishes_missing_metrics_from_recorded_zero(base_url: str):
    email = f"qa.metric-availability.{int(time.time())}@zcvios.local"
    password = "MetricAvailabilityPass123!"
    session: requests.Session | None = None

    try:
        register_response = requests.post(
            f"{base_url}/rpc/register",
            json={"name": "QA Metric Availability", "email": email, "password": password},
            timeout=20,
        )
        assert register_response.status_code == 200

        session = login_session(base_url, email, password)

        missing_response = session.get(f"{base_url}/rpc/reports/weekly", timeout=20)
        assert missing_response.status_code == 200
        missing_report = missing_response.json()
        assert missing_report["revenue"] is None
        assert missing_report["revenueStatus"] == "missing"
        assert missing_report["focusedEhr"] is None
        assert missing_report["focusedEhrStatus"] == "missing_revenue"
        assert missing_report["totalEhr"] is None
        assert missing_report["totalEhrStatus"] == "missing_revenue"
        assert missing_report["slope"] is None
        assert missing_report["slopeStatus"] == "insufficient_history"
        assert missing_report["scenarioRange"] is None
        assert "not a forecast" in missing_report["scenarioNotice"].lower()
        assert "projection" not in missing_report

        today = date.today().isoformat()
        log_response = session.post(
            f"{base_url}/rpc/logs",
            json={
                "date": today,
                "minutes": 60,
                "category": "LEVER",
                "completed": True,
                "note": "pytest-recorded-zero",
            },
            timeout=20,
        )
        assert log_response.status_code == 200

        revenue_response = session.post(
            f"{base_url}/rpc/revenue",
            json={
                "weekStart": today,
                "revenue": 0,
                "note": "pytest-recorded-zero",
            },
            timeout=20,
        )
        assert revenue_response.status_code == 200

        zero_response = session.get(f"{base_url}/rpc/reports/weekly", timeout=20)
        assert zero_response.status_code == 200
        zero_report = zero_response.json()
        assert zero_report["revenue"] == 0
        assert zero_report["revenueStatus"] == "available"
        assert zero_report["focusedEhr"] == 0
        assert zero_report["focusedEhrStatus"] == "available"
        assert zero_report["totalEhr"] == 0
        assert zero_report["totalEhrStatus"] == "available"
        assert zero_report["slope"] is None
        assert zero_report["slopeStatus"] == "insufficient_history"
        assert zero_report["scenarioRange"] is None
        assert "not a forecast" in zero_report["scenarioNotice"].lower()
        assert "projection" not in zero_report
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
