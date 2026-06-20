# Automation Implementation Reference

## Architecture

```text
application/               page-object composition
api/                       API service foundation
config/                    validated environment loading
core/
  artifacts/               screenshot, trace, and video lifecycle
  browser/                 browser and isolated context lifecycle
  context/                 scenario-scoped state
features/                  qualitative business specifications
hooks/                     Cucumber World and hooks
pages/                     OrangeHRM page objects and reusable components
reporting/                 Allure environment metadata
step_definitions/          thin page/service bindings by domain
unit/                      framework component tests
utils/                     data, actions, logging, retry, wait, and assertion utilities
```

## Execution Model

- One browser process is reused per Cucumber worker.
- Every scenario receives an isolated browser context, page, application object, and scenario context.
- Browser selection uses `BROWSER=chromium|firefox|webkit`.
- Headless mode uses `HEADLESS=true|false`.
- Parallelism uses `WORKERS=<number>`.
- Scenario retries use `RETRIES=<number>` and exclude `@no-retry` scenarios.
- Playwright auto-waiting is preferred; explicit waits are state-based and contain no fixed sleeps.
- Administrator storage state is created once per worker and reused by eligible scenarios.
- Authentication, session-security, and ESS scenarios always start without cached administrator state.

## Automation Status

- The default profile excludes `@wip` scenarios.
- `@wip` identifies qualitative specifications that do not yet have observable end-to-end automation.
- WIP scenarios are skipped explicitly when selected; they cannot produce false green results.
- Use `npm run test:wip` to inventory WIP scenarios with Cucumber dry-run output.

## Environment Resolution

Files load in this order, with process environment variables taking final precedence:

1. `.env`
2. `.env.local`

Required administrator credentials:

```text
ADMIN_USERNAME=Admin
ADMIN_PASSWORD=admin123
```

Optional stable ESS credentials:

```text
ESS_USERNAME=<username>
ESS_PASSWORD=<password>
```

ESS-dependent specifications remain `@wip` until stable credentials or controlled test-data provisioning are available.

## Implementation Rules

- Feature steps describe business behavior and contain no selectors.
- Step definitions delegate directly to page objects or application services.
- Locators belong in page objects or reusable components.
- Cross-page business journeys belong in dedicated service classes when implemented.
- Generated names and identifiers use `RandomData` and scenario-scoped state.
- New list pages reuse `TableComponent`; new forms reuse `FormComponent`.
- API behavior belongs in service classes derived from `BaseService`.
- Do not add hardcoded waits or shared mutable test state.
- Destructive records must use unique generated identities and scenario-owned cleanup.

## Data Utilities

- `TestDataLoader`: cached JSON and YAML loading with optional Zod validation.
- `readJson`: direct JSON reading.
- `readCsv`: header-based CSV parsing.
- `readExcel`: first-row header mapping for XLSX worksheets.
- `FileUploadHelper`: generated fixture creation and Playwright upload.
- `FileDownloadValidator`: download capture, persistence, and non-empty validation.
- `RandomData`: unique employees, usernames, passwords, names, text, and dates.

## Reporting And Diagnostics

- Allure Cucumber results: `reports/allure-results`
- Generated report: `reports/allure-report`
- Structured logs: `logs/automation.log`
- Failure artifacts: `artifacts/<scenario-id>`
- Screenshots, traces, and videos are retained on failure.
- `environment.properties` records environment, URL, browser, execution mode, workers, and Node version.

```powershell
npm run report:generate
npm run report:open
```

## Commands

```powershell
npm test
npm run test:smoke
npm run test:regression
npm run test:chromium
npm run test:firefox
npm run test:webkit
npm run test:all-browsers
npm run test:headed
npm run test:parallel
npm run test:focus
npm run test:unit
npm run test:dry-run
npm run check:architecture
npm run lint
npm run format:check
```

Run one scenario or Scenario Outline example by setting a feature path with a line number:

```powershell
$env:FEATURE_PATH='features/navigation/dashboard.feature:15'
npm run test:focus
```

## Public Demo Constraints

The OrangeHRM target is a shared public environment. Data can change between runs and concurrent users can modify the same catalogs. Stable CI execution should use a controlled OrangeHRM deployment, dedicated users, and seeded reference data. Mutation-heavy scenarios should use unique generated records and avoid relying on records already present in the public demo.

## Adding A Domain Flow

1. Add or refine the business scenario in the appropriate domain feature.
2. Add the business method to the owning page or domain service.
3. Add a thin step binding that only delegates to that method.
4. Reuse components and utilities before introducing a new abstraction.
5. Run Cucumber dry-run, lint, formatting, and a focused live scenario.
