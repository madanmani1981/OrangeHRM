# OrangeHRM E2E Framework

Production-oriented Playwright, JavaScript, and Cucumber BDD automation for OrangeHRM.

## Status

- Executable domains: authentication, navigation, and Maintenance credential validation.
- Remaining qualitative specifications are tagged `@wip` and excluded by default.
- WIP scenarios have no placeholder bindings and cannot report false passes.

## Structure

```text
application              page-object composition
config                   validated environment configuration
core                     browser, artifacts, and scenario context
pages                    OrangeHRM page objects and reusable components
reporting                Allure environment metadata
hooks                    Cucumber World and hooks
utils                    assertions, waits, retries, logging, and data utilities
features                 domain-based Gherkin specifications
step_definitions         thin page/service delegation
unit                     framework component tests
```

## Commands

```powershell
npm test
npm run test:unit
npm run test:dry-run
npm run check:architecture
npm run test:chromium
npm run test:all-browsers
npm run test:headed
npm run test:parallel
npm run test:wip
npm run lint
npm run format:check
```

Use `.env.example` as the environment contract. Local overrides belong in `.env` files.
