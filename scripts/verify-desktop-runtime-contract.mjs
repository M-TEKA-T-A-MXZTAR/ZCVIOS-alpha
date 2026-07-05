import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const read = (file) => readFile(file, "utf8");

const contract = await read("docs/DESKTOP_RUNTIME_CONTRACT.md");
const packageJson = JSON.parse(await read("package.json"));
const integrationTests = await read("tests/test_rpc_authenticated_flows.py");
const desktopApp = await read("desktop/src/App.tsx");
const tauriShell = await read("desktop/src-tauri/src/lib.rs");
const persistence = await read("desktop/src-tauri/src/persistence.rs");
const landingPage = await read("src/app/page.tsx");
const loginPage = await read("src/app/login/page.tsx");
const registerPage = await read("src/app/register/page.tsx");

for (const required of [
  "# ZCVIOS Desktop Runtime Contract",
  "desktop-first local program",
  "The desktop application is the product surface",
  "local SQLite database",
  "Browser rendering as implementation detail",
  "ZCVIOS_TEST_BASE_URL",
  "Explicit exclusions",
]) {
  assert.match(contract, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
}

assert.equal(
  packageJson.scripts["verify:desktop-runtime-contract"],
  "node scripts/verify-desktop-runtime-contract.mjs",
);
assert.match(packageJson.scripts["test:core"], /verify:desktop-runtime-contract/);
assert.equal(packageJson.scripts.test, "node scripts/run-pytest.mjs -q tests");

assert.match(integrationTests, /ZCVIOS_TEST_BASE_URL/);
assert.match(integrationTests, /does not start the local app runtime/);
assert.match(integrationTests, /Start ZCVIOS locally first/);
assert.doesNotMatch(
  integrationTests,
  /os\.environ\.get\("REACT_APP_BACKEND_URL",\s*"http:\/\/localhost:3000"\)/,
);

assert.match(desktopApp, /Desktop product surface · P0\.4D/);
assert.match(desktopApp, /Desktop shell owns the visible workspace/);
assert.match(desktopApp, /No manual browser step/);
assert.match(desktopApp, /SQLite persistence ready/);
assert.match(desktopApp, /invoke<string>\("open_data_folder"\)/);

assert.match(tauriShell, /initialize_local_profile/);
assert.match(tauriShell, /save_operator_baseline/);
assert.match(tauriShell, /open_data_folder/);
assert.match(tauriShell, /app_data_dir/);
assert.match(persistence, /pub const DATABASE_FILENAME: &str = "zcvios\.sqlite3";/);
assert.match(persistence, /apply_migrations/);
assert.match(persistence, /load_status/);

const browserAssumptionCopy = [landingPage, loginPage, registerPage, desktopApp].join("\n").toLowerCase();
for (const forbidden of ["open in browser", "web app", "cloud account"]) {
  assert.equal(
    browserAssumptionCopy.includes(forbidden),
    false,
    `UI copy must not describe the desktop product as ${forbidden}`,
  );
}

const collectSourceFiles = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectSourceFiles(target)));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(target);
    }
  }

  return files;
};

for (const file of await collectSourceFiles("src/app")) {
  const source = (await read(file)).toLowerCase();
  for (const forbidden of ["open in browser", "web app", "cloud account"]) {
    assert.equal(
      source.includes(forbidden),
      false,
      `${file} must not introduce browser/SaaS copy: ${forbidden}`,
    );
  }
}

console.log("PASS: desktop-first runtime contract, test harness boundary, and UI copy verified.");
