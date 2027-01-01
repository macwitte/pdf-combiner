const { parentPort, workerData } = require('node:worker_threads');
const { inspectPdf, mergePdfs } = require('./pdf.cjs');

async function run() {
  if (workerData.action === 'merge') {
    return mergePdfs(workerData.sources, workerData.destination);
  }
  const results = [];
  for (const file of workerData.files) {
    try {
      results.push({ ...file, ...await inspectPdf(file.path) });
    } catch (error) {
      results.push({ ...file, error: error.message });
    }
  }
  return results;
}

run().then(
  (result) => parentPort.postMessage({ result }),
  (error) => parentPort.postMessage({ error: error.message })
);
