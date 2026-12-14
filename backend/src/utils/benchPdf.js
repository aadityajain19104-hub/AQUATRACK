const fs = require('fs/promises');
const crypto = require('crypto');
const { generateInvoicePdf, getInvoiceFilePath } = require('../services/invoice.service');

async function runBenchmark() {
  const orderId = crypto.randomUUID();
  const order = {
    id: orderId,
    type: 'NEW_CAMPER',
    status: 'DELIVERED',
    amount: 150,
    camperId: crypto.randomUUID(),
    locationLabel: 'House 14, Main Market Road',
    locationLat: 26.9124,
    locationLng: 75.7873,
  };
  const user = {
    name: 'Benchmark Customer',
    phone: '+919876543210',
    email: 'bench@aquatrack.local',
    depositPaid: true,
    depositBalance: 500,
  };

  const start = performance.now();
  console.time('pdf-invoice');
  await generateInvoicePdf({ order, user });
  console.timeEnd('pdf-invoice');
  const elapsedMs = (performance.now() - start).toFixed(2);

  await fs.rm(getInvoiceFilePath(orderId), { force: true });
  console.log(`Generated PDF invoice in ${elapsedMs} ms`);
}

runBenchmark().catch((err) => {
  console.error(err);
  process.exit(1);
});
