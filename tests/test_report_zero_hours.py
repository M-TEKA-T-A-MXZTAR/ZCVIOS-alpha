from __future__ import annotations

import os
import subprocess
from pathlib import Path


def test_reports_preserve_zero_hours() -> None:
    repository_root = Path(__file__).resolve().parents[1]
    executable_name = "tsx.cmd" if os.name == "nt" else "tsx"
    tsx = repository_root / "node_modules" / ".bin" / executable_name
    verifier = repository_root / "scripts" / "verify-report-zero-hours.ts"

    assert tsx.is_file(), "Run npm ci before the Python test suite so tsx is available."
    assert verifier.is_file(), "The zero-hours report verifier must remain committed."

    result = subprocess.run(
        [str(tsx), str(verifier)],
        cwd=repository_root,
        capture_output=True,
        text=True,
        timeout=30,
        check=False,
    )

    assert result.returncode == 0, (
        "Zero-hours report verification failed.\n"
        f"stdout:\n{result.stdout}\n"
        f"stderr:\n{result.stderr}"
    )
