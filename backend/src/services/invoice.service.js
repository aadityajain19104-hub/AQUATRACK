const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const PDFDocument = require('pdfkit');
const { formatOrderType } = require('./chat.service');

const INVOICE_DIR = path.resolve(__dirname, '../../uploads/invoices');

function getInvoiceFilePath(orderId) {
  return path.join(INVOICE_DIR, `invoice-${orderId}.pdf`);
}

/**
 * Generates a PDF invoice for a delivered order using PDFKit and saves it to disk.
 */
async function generateInvoicePdf({ order, user }) {
  await fsp.mkdir(INVOICE_DIR, { recursive: true });
  const filePath = getInvoiceFilePath(order.id);
  const shortId = order.id.slice(0, 8).toUpperCase();

  await new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    doc
      .fontSize(22)
      .fillColor('#0369a1')
      .text('AquaTrack', { align: 'left' })
      .fontSize(10)
      .fillColor('#475569')
      .text('Guided Water Camper Delivery & Tracking Invoice')
      .moveDown(1.5);

    doc
      .fontSize(14)
      .fillColor('#0f172a')
      .text(`Invoice #INV-${shortId}`)
      .fontSize(10)
      .fillColor('#334155')
      .text(`Date: ${new Date().toISOString().slice(0, 10)}`)
      .text(`Order ID: ${order.id}`)
      .text(`Status: ${order.status}`)
      .moveDown(1);

    doc
      .fontSize(12)
      .fillColor('#0f172a')
      .text('Customer Details')
      .fontSize(10)
      .fillColor('#334155')
      .text(`Name: ${user.name}`)
      .text(`Phone: ${user.phone}`)
      .text(`Email: ${user.email}`)
      .text(`Delivery Location: ${order.locationLabel} (${order.locationLat.toFixed(4)}, ${order.locationLng.toFixed(4)})`)
      .moveDown(1);

    doc
      .fontSize(12)
      .fillColor('#0f172a')
      .text('Order Summary')
      .fontSize(10)
      .fillColor('#334155')
      .text(`Service Type: ${formatOrderType(order.type)}`)
      .text(`Assigned Camper ID: ${order.camperId || 'Standard Exchange'}`)
      .text(`Order Amount: Rs. ${order.amount}`)
      .moveDown(1);

    doc
      .fontSize(12)
      .fillColor('#0f172a')
      .text('Security Deposit Summary')
      .fontSize(10)
      .fillColor('#334155')
      .text(`Deposit Paid: ${user.depositPaid ? 'Yes' : 'No'}`)
      .text(`Remaining Deposit Balance: Rs. ${user.depositBalance}`)
      .moveDown(2);

    doc
      .fontSize(9)
      .fillColor('#64748b')
      .text('Thank you for choosing AquaTrack. Every camper is tracked via QR for clean, reliable delivery.', {
        align: 'center',
      });

    doc.end();

    stream.on('finish', resolve);
    stream.on('error', reject);
    doc.on('error', reject);
  });

  return {
    filePath,
    invoiceUrl: `/api/invoices/${order.id}`,
  };
}

module.exports = { INVOICE_DIR, getInvoiceFilePath, generateInvoicePdf };
