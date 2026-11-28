# Playwright E2E Framework

![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)

An end-to-end and API test automation framework built with **Playwright + TypeScript**.
It shows how I design automation that is **fast, stable and easy to maintain**: user-facing locators,
no hard-coded waits, isolated test data, role-based access tests, network mocking and a sharded CI pipeline.

| Target | What it is | What is tested |
| --- | --- | --- |
| [SauceDemo](https://www.saucedemo.com) | Demo e-commerce web app | Sign in, access control by account, product sorting, cart, checkout |
| [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html) | Public practice REST API | CRUD, authorization (403), search, contract checks, data variations |
| [Playwright API-mocking demo](https://demo.playwright.dev/api-mocking/) | Small app that renders an API list | Mocked, patched and empty responses; waiting on real responses |

**66 tests** across Chromium, Firefox and API. The whole suite runs in about 25 seconds locally.

---

## Quick start

```bash
npm ci
npx playwright install chromium firefox
npm test                 # everything
npm run test:smoke       # @smoke tests only
npm run test:api         # API tests only
npm run test:e2e         # UI tests on Chromium
npm run test:ui-mode     # Playwright UI mode
npm run report           # open the last HTML report
```

No setup is needed: the defaults in `src/config/env.ts` point to the public demo sites.
To override them, copy `.env.example` to `.env`.

## Project structure

```
├── .github/workflows/playwright.yml   # CI: lint + type check, 2 shards, merged HTML report
├── Jenkinsfile                        # Jenkins: Docker agent, credentials store, JUnit + HTML report
├── playwright.config.ts               # projects: setup, ui-chromium, ui-firefox, api
├── src/
│   ├── api/BookingClient.ts           # thin API client used by tests and fixtures
│   ├── config/                        # environment variables and paths
│   ├── data/                          # test data builders and the access matrix
│   ├── fixtures/index.ts              # page objects + API fixtures with setup/cleanup
│   ├── pages/                         # page objects and shared components (Header)
│   └── utils/sorting.ts               # isSorted(), parsePrice()
└── tests/
    ├── auth.setup.ts                  # signs in once, saves storageState
    ├── api/booking.spec.ts
    └── ui/
        ├── access-control.spec.ts     # access matrix, protected pages, sign out
        ├── checkout.spec.ts           # end-to-end purchase + validation
        ├── inventory.spec.ts          # sorting, cart badge, product cards
        ├── login.spec.ts              # data-driven negative cases
        └── network.spec.ts            # route.fulfill, route.fetch, waitForResponse
```

## Design decisions

### Stability first: how flaky tests are prevented
- **No sleeps.** `waitForTimeout` is banned by ESLint (`playwright/no-wait-for-timeout`).
  Tests wait for real conditions: web-first assertions, `waitForResponse`, or `toHaveURL`.
- **No missing `await`s.** `@typescript-eslint/no-floating-promises` fails the build on a forgotten await,
  the most common cause of race conditions.
- **User-facing locators.** `getByRole`, `getByPlaceholder` and `getByTestId` (`data-test`), never structural CSS or XPath.
- **Retrying assertions.** `expect(locator).toHaveText()` instead of reading text once. When a raw value is needed
  (`allTextContents()`), the page object first waits for the list to render.
- **Slow paths handled explicitly.** `performance_glitch_user` takes about 5 seconds to sign in. The test waits for
  the real outcome with a longer timeout on that one assertion instead of adding a sleep.
- **Isolation.** Every test gets a fresh browser context, so tests run fully in parallel with no shared state.
- **Retries only in CI**, with `trace: 'on-first-retry'`, so every failure comes with a trace to debug it.
- Check a test for flakiness locally with `npm run test:flaky-check` (runs each UI test 10 times).

### Test data management
- The `booking` fixture **creates its own record through the API and deletes it afterwards**, even when the test fails.
- `buildBooking()` is a builder with defaults: tests override only the fields that matter to them.
- Names get a unique suffix (`uniqueId()`), so parallel runs never collide.

### Authentication
- `tests/auth.setup.ts` signs in **once** and saves the session with `storageState`.
  UI tests start authenticated, which removes a repeated UI login from every test.
- Tests about signing in opt out with `test.use({ storageState: { cookies: [], origins: [] } })`.

### Role-based access
- `ACCESS_MATRIX` in `src/data/users.ts` lists each account and whether it can sign in.
  The spec loops over the table, so a new account is a one-line change.
- Protected pages are checked for anonymous visitors, and sign-out is verified by trying the URL again.
- On the API side, an update without a token must return **403** and must not change the data.

### Network
- `route.fulfill` mocks responses to test states that are hard to create (custom data, empty list).
- `route.fetch` patches a real response to inject a record.
- `waitForResponse` is started **before** the action that triggers the request, then the UI is compared with the API data.

### API testing
- A thin `BookingClient` keeps HTTP details out of the tests.
- A light contract check validates the fields and types consumers rely on.
- Known API quirks (200 on bad credentials, 201 on delete) are asserted and documented, not hidden.

### CI/CD
The same suite runs in two CI systems. The reporter is chosen automatically in `playwright.config.ts`.

**GitHub Actions** (`.github/workflows/playwright.yml`)
- **Static checks first** (type check + lint), then the tests in **2 parallel shards**.
- Blob reports from each shard are merged into one HTML report, uploaded as an artifact.
- Runs on every pull request, on `main`, on a nightly schedule and on demand.

**Jenkins** (`Jenkinsfile`)
- Runs inside the **official Playwright Docker image**, so browsers and OS dependencies are identical on every build.
- Type check and lint run as **parallel stages** before the tests.
- Test passwords come from the **Jenkins credentials store** through `withCredentials`, never from the code.
- A `TEST_SCOPE` parameter runs everything, only `@smoke`, or only the API tests. Target URLs are parameters too.
- **JUnit results** show pass/fail trends in Jenkins, the **HTML report** is published on each build,
  and traces, screenshots and videos are archived as artifacts.
- Nightly run on weekdays with `cron('H 6 * * 1-5')`.

Jenkins setup:
1. Install the plugins: Pipeline, Docker Pipeline, Credentials Binding, JUnit and HTML Publisher.
   The agent needs Docker.
2. Add two **Secret text** credentials: `saucedemo-password` and `restful-booker-password`.
3. Create a **Pipeline** (or Multibranch Pipeline) job that reads the `Jenkinsfile` from this repository.

In both pipelines, retries are enabled only in CI with `trace: 'on-first-retry'`,
and `forbidOnly` stops a forgotten `test.only` from reaching the pipeline.

## What I would add next
- Visual regression with `toHaveScreenshot()` inside the official Playwright Docker image.
- Accessibility checks with `@axe-core/playwright` for WCAG 2.1 AA.
- A JSON schema validator (for example Zod or Ajv) for stricter API contracts.
- Test results published to a dashboard to track the flaky rate and duration over time.

---

**Author:** Alejandro Ruelas, Senior QA Automation Engineer · [LinkedIn](https://www.linkedin.com/in/alejandro-ruelas-a095a32b)
