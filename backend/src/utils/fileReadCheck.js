const fs = require('fs/promises');
const path = require('path');

/**
 * Phase 0 ready-when check: reads a file and prints its contents using async/await.
 */
async function readSampleFile() {
  const targetPath = path.resolve(__dirname, '../../package.json');
  const contents = await fs.readFile(targetPath, 'utf8');
  console.log('Successfully read file with async/await:', targetPath);
  console.log(contents);
}

if (require.main === module) {
  readSampleFile().catch((err) => {
    console.error('Failed to read file:', err);
    process.exit(1);
  });
}

module.exports = { readSampleFile };
