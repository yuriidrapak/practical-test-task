# SD-001: Last Name updates First Name for problem_user

Status: open. SD-001 is the local defect ID. No external issue link was provided.

Severity: high. Checkout is blocked for the affected account.

Suggested priority: high. The account cannot reach the checkout overview.

Observed: 14 December 2026, Sauce Demo in Chromium with Playwright 1.66.0.

Test: [UI-001 checkout](../tests/checkout.spec.ts), `problem-user` project.

## Steps

1. Sign in as the configured problem user.
2. Add Sauce Labs Backpack and Sauce Labs Bike Light.
3. Open the cart and choose Checkout.
4. Enter `Alex` as First Name, `Morgan` as Last Name and `SW1A 1AA` as Zip/Postal Code.

Expected: the fields keep their entered values and checkout can continue to the overview.

Actual: Last Name stays empty and First Name becomes `Morgan`. Checkout cannot proceed normally.

## Evidence

When the normal surname assertion fails and this exact field state is present, the console prints:

```text
[SD-001] Checkout is blocked: Last Name updates First Name. Expected Last Name="Morgan"; actual Last Name="" and First Name="Morgan".
```

Playwright records the bug ID as an annotation and keeps the console message with the test result. It also saves a screenshot and trace in `e2e/test-results/`. The HTML and JSON reports show the failed test and its bug ID. GitHub Actions keeps the console diagnostics in the job log and uploads the reports even when the test fails.

## Reporting decision

The test fails normally and returns exit code 1. The E2E workflow stays red. There is no skip or expected-failure marker.

Skipping a known bug can give a green result while the product remains broken. Keep the original pass criteria and attach the bug ID and evidence so reviewers can see why the test failed. Failures with a different cause must not be labelled SD-001.

After a fix, rerun the same test. It should pass with the existing assertions. Confirm the fix before closing the bug record.
