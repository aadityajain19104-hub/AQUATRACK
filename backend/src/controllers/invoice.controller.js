const fs = require('fs');
const prisma = require('../utils/prisma');
const invoiceService = require('../services/invoice.service');

async function downloadInvoice(req, res, next) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.orderId },
      include: { user: true },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (req.user.role !== 'ADMIN' && order.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const filePath = invoiceService.getInvoiceFilePath(order.id);
    if (!fs.existsSync(filePath)) {
      if (order.status !== 'DELIVERED') {
        return res.status(404).json({ error: 'Invoice is only available after delivery' });
      }
      await invoiceService.generateInvoicePdf({ order, user: order.user });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="aquatrack-invoice-${order.id.slice(0, 8)}.pdf"`);

    const stream = fs.createReadStream(filePath);
    stream.on('error', (err) => {
      if (!res.headersSent) {
        next(err);
      } else {
        res.destroy(err);
      }
    });
    res.on('close', () => {
      stream.destroy();
    });
    return stream.pipe(res);
  } catch (err) {
    return next(err);
  }
}

module.exports = { downloadInvoice };
