const { mkdirSync } = require('node:fs');
const { resolve } = require('node:path');
const newman = require('newman');

const collectionNames = ['user-contract', 'create-and-read-post', 'users-and-posts'];
const workspaceRoot = resolve(__dirname, '..');
const reportsDirectory = resolve(workspaceRoot, 'reports');

function runCollection(name) {
  return new Promise((resolveRun) => {
    newman.run(
      {
        collection: resolve(workspaceRoot, 'collections', `${name}.json`),
        environment: resolve(workspaceRoot, 'environments/jsonplaceholder.json'),
        reporters: ['cli', 'json'],
        reporter: {
          cli: { noSummary: true },
          json: {
            export: resolve(reportsDirectory, `${name}.json`),
          },
        },
        timeoutRequest: 15_000,
      },
      (error, summary) => {
        if (error) {
          console.error(`${name}: ${error.message}`);
        }

        resolveRun({ name, error, summary });
      },
    );
  });
}

function hasFailed(result) {
  const run = result.summary?.run;

  return (
    Boolean(result.error) ||
    !run ||
    run.failures.length > 0 ||
    Object.values(run.stats).some((counts) => counts.failed > 0 || counts.pending > 0) ||
    run.stats.requests.total === 0 ||
    run.stats.assertions.total === 0
  );
}

function printSummary(results, startedAt) {
  const table = {
    collections: { executed: results.length, failed: results.filter(hasFailed).length },
  };
  const metrics = {
    iterations: 'iterations',
    requests: 'requests',
    'test-scripts': 'testScripts',
    'prerequest-scripts': 'prerequestScripts',
    assertions: 'assertions',
  };

  for (const [label, metric] of Object.entries(metrics)) {
    table[label] = results.reduce(
      (total, result) => {
        const counts = result.summary?.run.stats[metric];

        total.executed += (counts?.total ?? 0) - (counts?.pending ?? 0);
        total.failed += counts?.failed ?? 0;
        return total;
      },
      { executed: 0, failed: 0 },
    );
  }

  const responseTimes = results.flatMap((result) =>
    (result.summary?.run.executions ?? [])
      .filter((execution) => execution.response)
      .map((execution) => execution.response.responseTime),
  );
  const receivedBytes = results.reduce(
    (total, result) => total + (result.summary?.run.transfers.responseTotal ?? 0),
    0,
  );

  table['total run duration'] = { executed: `${Date.now() - startedAt} ms`, failed: '-' };
  table['total data received'] = {
    executed: `${(receivedBytes / 1024).toFixed(2)} KiB`,
    failed: '-',
  };

  if (responseTimes.length > 0) {
    const average = responseTimes.reduce((total, value) => total + value, 0) / responseTimes.length;
    table['average response time'] = { executed: `${average.toFixed(0)} ms`, failed: '-' };
  }

  console.log('\nAPI results');
  console.table(table);
}

async function main() {
  const requestedCollections = process.argv.slice(2);
  const selectedCollections =
    requestedCollections.length > 0 ? requestedCollections : collectionNames;

  if (selectedCollections.some((name) => !collectionNames.includes(name))) {
    throw new Error(`Select a collection: ${collectionNames.join(', ')}`);
  }

  mkdirSync(reportsDirectory, { recursive: true });
  const results = [];
  const startedAt = Date.now();

  for (const name of selectedCollections) {
    try {
      results.push(await runCollection(name));
    } catch (error) {
      console.error(`${name}: ${error.message}`);
      results.push({ name, error });
    }
  }

  printSummary(results, startedAt);

  if (results.some(hasFailed)) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
