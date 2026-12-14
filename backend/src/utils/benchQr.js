const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const QRCode = require('qrcode');

async function runBenchmark() {
  const outDir = path.resolve(__dirname, '../../uploads/bench_qr');
  await fs.mkdir(outDir, { recursive: true });

  const start = performance.now();
  console.time('qr-20-sequence');
  for (let i = 0; i < 20; i += 1) {
    const id = crypto.randomUUID();
    await QRCode.toFile(path.join(outDir, `${id}.png`), id, { width: 300, margin: 2 });
  }
  console.timeEnd('qr-20-sequence');
  const elapsedMs = (performance.now() - start).toFixed(2);

  await fs.rm(outDir, { recursive: true, force: true });
  console.log(`Generated 20 QR codes sequentially in ${elapsedMs} ms`);
}

runBenchmark().catch((err) => {
  console.error(err);
  process.exit(1);
});
