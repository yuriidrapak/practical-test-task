const { mkdirSync } = require('node:fs');
const { resolve } = require('node:path');
const newman = require('newman');

const collection = require('../collections/jsonplaceholder.json');
const workspaceRoot = resolve(__dirname, '..');
const reportsDirectory = resolve(workspaceRoot, 'reports');

function folderNames(items) {
  return items.flatMap((item) => (item.item ? [item.name, ...folderNames(item.item)] : []));
}

function hasFailed(error, summary) {
  const run = summary?.run;

  return (
    Boolean(error) ||
    !run ||
    run.failures.length > 0 ||
    Object.values(run.stats).some((counts) => counts.failed > 0 || counts.pending > 0) ||
    run.stats.requests.total === 0 ||
    run.stats.assertions.total === 0
  );
}

function main() {
  const selectedFolders = process.argv.slice(2);
  const availableFolders = folderNames(collection.item);

  if (selectedFolders.some((name) => !availableFolders.includes(name))) {
    throw new Error(`Select a folder: ${availableFolders.join(', ')}`);
  }

  mkdirSync(reportsDirectory, { recursive: true });
  newman.run(
    {
      collection,
      environment: resolve(workspaceRoot, 'environments/jsonplaceholder.json'),
      ...(selectedFolders.length > 0 ? { folder: selectedFolders } : {}),
      reporters: ['cli', 'json'],
      reporter: { json: { export: resolve(reportsDirectory, 'jsonplaceholder.json') } },
      timeoutRequest: 15_000,
    },
    (error, summary) => {
      if (error) console.error(error.message);
      if (hasFailed(error, summary)) process.exitCode = 1;
    },
  );
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
