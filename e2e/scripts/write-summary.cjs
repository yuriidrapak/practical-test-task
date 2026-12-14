const { appendFileSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { stripVTControlCharacters } = require('node:util');

const reportsDirectory = resolve(__dirname, '../reports');

function escapeCell(value) {
  return stripVTControlCharacters(String(value))
    .replaceAll('&', '&amp;')
    .replaceAll('|', '\\|')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replace(/[\r\n]+/g, ' ');
}

function collectTests(suites) {
  return suites.flatMap((suite) => [
    ...(suite.specs ?? []).flatMap((spec) =>
      spec.tests.map((test) => ({ ...test, title: spec.title })),
    ),
    ...collectTests(suite.suites ?? []),
  ]);
}

function describeResult(test) {
  if (
    !['expected', 'unexpected', 'flaky', 'skipped'].includes(test.status) ||
    !['passed', 'failed', 'skipped'].includes(test.expectedStatus) ||
    !Array.isArray(test.results)
  ) {
    throw new Error(`Invalid test result: ${test.title}.`);
  }

  const status = test.results.at(-1)?.status;

  if (!['passed', 'failed', 'timedOut', 'skipped', 'interrupted'].includes(status)) {
    throw new Error(`Invalid execution result: ${test.title}.`);
  }

  if (status === 'skipped') return 'Skipped';
  if (status === 'passed' && test.status === 'expected' && test.expectedStatus === 'passed') {
    return 'Passed';
  }

  return 'Failed';
}

function firstLine(value) {
  return (
    stripVTControlCharacters(String(value ?? ''))
      .trim()
      .split(/\r?\n/)[0] ?? ''
  );
}

function describeFailure(test) {
  const result = test.results.at(-1);
  const annotation = [...(result.annotations ?? []), ...(test.annotations ?? [])].find(
    (item) => item.type === 'known-defect',
  );
  const error = result.errors?.find((item) => item.message || item.value);
  const cause = stripVTControlCharacters(String(annotation?.description ?? '')).trim();
  const reason = firstLine(error?.message ?? error?.value);

  return {
    defect: cause.match(/\b[A-Z][A-Z0-9]*-\d+\b/)?.[0] ?? (cause ? 'Known defect' : '-'),
    details:
      [cause, reason].filter(Boolean).join('; ') || `Test finished with status ${result.status}.`,
  };
}

const lines = ['## E2E results', ''];

try {
  const report = JSON.parse(readFileSync(resolve(reportsDirectory, 'playwright.json'), 'utf8'));
  const tests = collectTests(report.suites);
  const results = tests.map((test) => {
    const outcome = describeResult(test);

    return {
      test,
      outcome,
      ...(outcome === 'Failed' ? describeFailure(test) : { defect: '-', details: '-' }),
    };
  });
  const count = (outcome) => results.filter((result) => result.outcome === outcome).length;
  const failed = count('Failed');

  lines.push(
    '| Passed | Failed | Skipped |',
    '| --- | --- | --- |',
    `| ${count('Passed')} | ${failed} | ${count('Skipped')} |`,
    '',
    '| Project | Test | Result | Defect | Details |',
    '| --- | --- | --- | --- | --- |',
    ...results.map(
      ({ test, outcome, defect, details }) =>
        `| ${[test.projectName, test.title, outcome, defect, details].map(escapeCell).join(' | ')} |`,
    ),
    '',
  );

  const errors = (report.errors ?? []).map((error) => error.message ?? error.value);
  if (tests.length === 0) errors.push('No test results were produced.');
  if (tests.length > 0 && count('Skipped') === tests.length) errors.push('All tests were skipped.');

  if (errors.length > 0) {
    lines.push('### Run errors', '', ...errors.map((error) => `- ${escapeCell(error)}`), '');
  }

  if (failed > 0 || errors.length > 0) process.exitCode = 1;
} catch (error) {
  lines.push(`Results are unavailable: ${escapeCell(error.message)}. Check the job logs.`, '');
  process.exitCode = 1;
}

const summary = `${lines.join('\n')}\n`;
mkdirSync(reportsDirectory, { recursive: true });
writeFileSync(resolve(reportsDirectory, 'summary.md'), summary);

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
}
