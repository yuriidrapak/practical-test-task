const { appendFileSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');

const reportsDirectory = resolve(__dirname, '../reports');
const collectionReports = [
  { filename: 'user-contract.json', name: 'User contracts' },
  { filename: 'create-and-read-post.json', name: 'Create and read a post' },
  { filename: 'users-and-posts.json', name: 'Users and their posts' },
];

function escapeCell(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('\\', '\\\\')
    .replaceAll('|', '\\|')
    .replace(/\r?\n/g, '<br>');
}

function readCounts(value, label) {
  if (
    !value ||
    !['total', 'failed', 'pending'].every(
      (key) => Number.isInteger(value[key]) && value[key] >= 0,
    ) ||
    value.failed + value.pending > value.total
  ) {
    throw new Error(`Invalid ${label} totals.`);
  }

  return value;
}

function readResult(collection) {
  try {
    const report = JSON.parse(readFileSync(resolve(reportsDirectory, collection.filename), 'utf8'));
    const requests = readCounts(report?.run?.stats?.requests, 'request');
    const assertions = readCounts(report?.run?.stats?.assertions, 'assertion');
    const executions = report.run.executions;

    if (!Array.isArray(executions) || executions.length === 0) {
      throw new Error('Missing request executions.');
    }

    if (requests.total !== executions.length) {
      throw new Error('Request totals do not match executions.');
    }

    const executedAssertions = executions.reduce((total, execution) => {
      if (!execution || typeof execution !== 'object' || Array.isArray(execution)) {
        throw new Error('Invalid request execution.');
      }

      const executionAssertions = execution.assertions === undefined ? [] : execution.assertions;

      if (!Array.isArray(executionAssertions)) {
        throw new Error('Invalid execution assertions.');
      }

      return total + executionAssertions.length;
    }, 0);

    if (assertions.total !== executedAssertions) {
      throw new Error('Assertion totals do not match executions.');
    }

    if (!Array.isArray(report.run.failures)) {
      throw new Error('Missing failure details.');
    }

    const failures = report.run.failures.map((failure) => {
      if (!failure?.error || typeof failure.error.message !== 'string') {
        throw new Error('Invalid failure details.');
      }

      return {
        request: failure.source?.name ?? 'Request unavailable',
        check: failure.error.test ?? failure.error.name ?? 'Failure',
        details: failure.error.message,
      };
    });
    const failed =
      Object.values(report.run.stats).some((counts) => counts?.failed > 0) || failures.length > 0;
    const incomplete =
      requests.total === 0 ||
      assertions.total === 0 ||
      requests.pending > 0 ||
      assertions.pending > 0;
    const status = failed ? 'Failed' : incomplete ? 'Incomplete' : 'Passed';

    if (status !== 'Passed' && failures.length === 0) {
      failures.push({
        request: 'Collection',
        check: status,
        details: `${requests.failed} failed requests; ${assertions.failed} failed assertions; ${requests.pending} pending requests; ${assertions.pending} pending assertions.`,
      });
    }

    return {
      ...collection,
      requests: requests.total,
      assertions: assertions.total,
      passed: assertions.total - assertions.failed - assertions.pending,
      failed: assertions.failed,
      status,
      failures,
    };
  } catch (error) {
    const status = error.code === 'ENOENT' ? 'Missing report' : 'Invalid report';

    return {
      ...collection,
      requests: '-',
      assertions: '-',
      passed: '-',
      failed: '-',
      status,
      failures: [
        {
          request: 'Report',
          check: status,
          details: `${collection.filename}: ${error.code === 'ENOENT' ? 'File not found.' : error.message}`,
        },
      ],
    };
  }
}

const results = collectionReports.map(readResult);
const lines = [
  '# API test results',
  '',
  ...(process.env.REPORT_ARTIFACT_URL
    ? [`[Download API reports](${process.env.REPORT_ARTIFACT_URL})`, '']
    : []),
  'Passed and failed counts refer to assertions.',
  '',
  '| Collection | Requests | Assertions | Passed | Failed | Result |',
  '| --- | ---: | ---: | ---: | ---: | --- |',
  ...results.map(
    (result) =>
      `| ${[result.name, result.requests, result.assertions, result.passed, result.failed, result.status].map(escapeCell).join(' | ')} |`,
  ),
];

for (const result of results) {
  if (result.failures.length === 0) {
    continue;
  }

  lines.push('', `## ${result.name}`, '', '| Request | Check | Details |', '| --- | --- | --- |');

  for (const failure of result.failures) {
    lines.push(
      `| ${[failure.request, failure.check, failure.details].map(escapeCell).join(' | ')} |`,
    );
  }
}

const summary = `${lines.join('\n')}\n`;

mkdirSync(reportsDirectory, { recursive: true });
writeFileSync(resolve(reportsDirectory, 'summary.md'), summary);

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
}

if (results.some((result) => result.status !== 'Passed')) {
  process.exitCode = 1;
}
