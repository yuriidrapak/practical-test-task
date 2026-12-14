# QA practical task

This project tests Sauce Demo checkout and the JSONPlaceholder API. It has two npm workspaces:

- `e2e`: Playwright and TypeScript, with page objects and fixtures.
- `postman`: one Postman collection run with Newman.

The SQL queries are in [sql/queries.sql](sql/queries.sql). The [test plan](docs/test-plan.md) lists the coverage.

## Setup

Node.js must be installed. Run these commands from the repository root:

```sh
npm install
npx playwright install chromium
cp e2e/.env.example e2e/.env
```

E2E reads the app URL and demo credentials from `e2e/.env`. Shell variables override that file. API tests use `postman/environments/jsonplaceholder.json` for the base URL and missing user and post IDs.

Local environment files and reports are excluded from Git.

## Run

Run these commands from the repository root:

```sh
npm run e2e:open
npm run e2e:test
npm run api:test
npm run lint:fix
npm run format
```

The first opens Playwright UI. The second runs the E2E tests. The third runs the complete API collection.

Run both test commands for the full suite. E2E returns exit code 1 while SD-001 is open; run the API command separately so it still executes.

To run one UI scenario or one API scenario folder:

```sh
npm run e2e:test -- tests/checkout.spec.ts --project=standard-user
npm run api:test -- "Standard post"
```

`npm run lint:fix` applies Oxlint's safe fixes to both workspaces. `npm run format` uses Oxfmt to format source files, configuration and documentation across the repository. Generated reports are excluded.

Use camelCase for variables and functions, PascalCase for classes and types, and kebab-case for filenames. Oxlint has no native equivalent of the previous naming rule, so naming stays part of code review.

Each test calls the `loginUI(accountRole)` fixture method in its first step. The fixture signs in through the login page. The test checks that inventory is loaded and the cart is empty before adding products. Tests use fresh browser contexts. Retries are disabled.

## UI tests

The UI suite covers these behaviours across three spec files:

- `checkout.spec.ts`: run the same two-product checkout for `standard_user` and `problem_user`. Check the item total, tax and total against prices read from inventory.
- `cart.spec.ts`: remove a product and recalculate checkout amounts, remove the final product, and keep cart contents when continuing shopping.
- `checkout-validation.spec.ts`: submit each required field empty, submit all fields empty, then check recovery after correcting a missing surname.

Cart changes and form validation run as `standard_user`. Negative validation cases pass when the app rejects incomplete details. The `problem_user` checkout fails while SD-001 is open. The [coverage table](docs/test-plan.md) maps each case to its checks.

## Known bug: SD-001

The `problem_user` account runs the same checkout test as `standard_user`. Entering a surname puts it into First Name and leaves Last Name empty. This blocks checkout.

The test must fail. The E2E command returns exit code 1, and the E2E workflow stays red while the bug is open. We do not skip the test or mark it as an expected failure. Skipping can make the results look green while checkout is still broken. Keeping the failure visible gives reviewers an accurate picture of the product.

When this bug is reproduced, the console prints the bug ID, the reason and the expected and actual values:

```text
[SD-001] Checkout is blocked: Last Name updates First Name. Expected Last Name="Morgan"; actual Last Name="" and First Name="Morgan".
```

The report includes the bug ID, failure details, a screenshot and a trace. Other failures keep their own error and are not labelled SD-001. After the bug is fixed, the same test should pass without changing its assertions.

`SD-001` is a local bug ID. It does not refer to an external tracker task. The [bug record](e2e/docs/known-defects.md) has the steps, impact and evidence.

## Reports

Use Playwright UI to inspect test steps, screenshots and traces. Command-line runs save these files:

Open the saved HTML report after a test run:

```sh
npm exec --workspace e2e -- playwright show-report
```

| Report                 | Location                               |
| ---------------------- | -------------------------------------- |
| Playwright HTML        | `e2e/playwright-report/`               |
| Playwright JSON        | `e2e/reports/playwright.json`          |
| Screenshots and traces | `e2e/test-results/`                    |
| API JSON               | `postman/reports/jsonplaceholder.json` |

Newman prints request and assertion results followed by one summary table for the selected run. It saves one JSON report at `postman/reports/jsonplaceholder.json`.

## GitHub Actions

[E2E tests](.github/workflows/e2e.yml) and [API tests](.github/workflows/api.yml) run separately when their code or configuration changes, and on manual runs. README-only changes do not run the tests.

The test runners print their results in the job logs. Each workflow adds a report download link. E2E failures include the bug ID when a known bug is reproduced. The E2E workflow will fail when SD-001 reproduces. The API workflow runs independently.

Share the workflow run URL with reviewers. Reports stay available for 30 days, including failed runs. The `e2e-results` download contains the HTML report, JSON results, screenshots and traces. The `api-results` download contains the Newman JSON report. Reviewers need to sign in to GitHub and have access to the repository to download them.

The workflows use public demo credentials. Local environment files are not uploaded.

## API tests

Import [postman/collections/jsonplaceholder.json](postman/collections/jsonplaceholder.json) and [postman/environments/jsonplaceholder.json](postman/environments/jsonplaceholder.json) into Postman. Select the JSONPlaceholder environment. The collection has three folders:

- `User contracts`: validate users `1` and `10` against the full nested schema. Missing, zero and nonnumeric user IDs must return 404 with `{}`. Negative schema controls check that missing properties, wrong types, blank strings, invalid IDs and invalid email addresses are rejected.
- `Create and read a post`: check an existing post, then create and read back standard, Unicode/multiline and empty-text payloads. POST must return 201, echo the complete input and provide an ID. Each following GET must use that returned ID and return 404 with `{}`.
- `Users and their posts`: get users, select one, get their posts, then get a missing post. Expected statuses are 200, 200 and 404. These three requests run in order because the second uses the selected user ID.

Shared scripts at collection level check status codes, JSON schemas, content types and resource identity. Every array item is validated. User schemas require nested properties and nonempty strings. Schema controls alter copies of a live response to prove malformed data is rejected; they are separate from the endpoint checks.

JSONPlaceholder does not save new posts and accepts empty title and body strings. The post schema still requires all properties and their types. The tests check exact echoed values, including Unicode, line breaks and empty strings. They do not expect the fake service to enforce a real application's input validation.

Run the whole collection or select a folder in the Postman runner. Each top-level folder can run on its own. Each POST clears the previous payload and returned ID. Readback requires that POST and checks the resolved request path. Run POST/readback pairs and the three users/posts requests in order.

## SQL

Run each statement from [sql/queries.sql](sql/queries.sql) separately in the [W3Schools SQL editor](https://www.w3schools.com/sql/trysql.asp?filename=trysql_select_all).

The first lists customers who used United Package, counts their distinct orders and adds up the order values. The second lists customers who placed orders but never used United Package. It excludes customers who used both United Package and another shipper.

Both queries stay in one SQL file, as the task requests. [sql/results.md](sql/results.md) contains the full W3Schools results: 45 customers for the first query and 29 for the second.

## Design decisions

- Page objects keep selectors and UI actions out of tests. Cart and overview pages share the cart-item component.
- Fixtures create page objects for each test. Browser contexts keep carts separate.
- Each test calls the login fixture explicitly so the actor and preconditions are visible. This uses fresh login per test in place of the PDF's shared setup project and storageState.
- Checkout totals use prices read from the page. Calculations use integer cents.
- Known bugs fail normally. The bug ID and evidence explain the failure without changing the pass criteria.
- API tests check the fake service's real behaviour. A created post is not saved, so no cleanup request is needed.
- One Postman collection keeps request paths and schemas together and can be run in Postman or Newman. This API workspace replaces the PDF's separate typed TypeScript HTTP client layer.
- E2E and API workflows run separately and upload reports even when tests fail.
- The UI suite covers Chromium. Extra browsers and more login cases are outside this task's scope.
- With 500 tests and five engineers, split ownership by feature, shard CI runs, keep report history and use separate accounts for tests that change server data.

## Assumptions

- Checkout uses USD, one unit per product, no discount or delivery charge, and 8% tax rounded to the nearest cent. The rate is set in [checkout-data.ts](e2e/data/checkout-data.ts).
- Sauce Demo stores login and cart data in the browser. Tests stop at the overview and do not place an order.
- JSONPlaceholder users `1` and `10` and post `1` exist. User and post IDs `999999` do not. Zero and nonnumeric user IDs return 404. The users/posts collection selects the first returned user.
- The SQL dataset has current product prices, not historical order prices. Order value uses quantity multiplied by the available product price.

## Project layout

```text
e2e/                Playwright tests, configuration and reports
postman/            Collection, environment, Newman scripts and reports
sql/                SQL queries and recorded results
docs/               Test plan
.github/workflows/  E2E and API workflows
```

## Last local run

Verified on 14 December 2026 with Node.js 26.15.0 and TypeScript 7.0.2:

- E2E: nine tests passed. The problem-user checkout failed normally on SD-001. No tests were skipped. Exit code: 1.
- API: 15 requests and 61 assertions passed in one collection.
- TypeScript, Oxlint and Oxfmt checks passed.
- Both SQL queries ran in W3Schools and passed separate SQLite checks for duplicate order lines, mixed shippers and customers without orders.
