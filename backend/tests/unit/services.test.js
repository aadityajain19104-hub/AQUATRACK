const fs = require('fs');
const fsp = require('fs/promises');
const crypto = require('crypto');
const chatService = require('../../src/services/chat.service');
const invoiceService = require('../../src/services/invoice.service');
const orderService = require('../../src/services/order.service');

describe('Chat, Order Pricing & Invoice Services (Unit)', () => {
  it('calculates default order prices by type', () => {
    expect(orderService.getOrderPrice('NEW_CAMPER')).toBe(150);
    expect(orderService.getOrderPrice('EXCHANGE')).toBe(40);
    expect(orderService.getOrderPrice('REFILL')).toBe(30);
  });

  it('formats status chat messages cleanly for every order event', () => {
    const order = {
      id: '12345678-abcd-ef00-1234-567890abcdef',
      type: 'EXCHANGE',
      locationLabel: 'Ward 4 Main Road',
    };
    expect(chatService.buildStatusMessage(order, 'REQUESTED')).toContain('#12345678');
    expect(chatService.buildStatusMessage(order, 'CONFIRMED')).toContain('confirmed');
    expect(chatService.buildStatusMessage(order, 'EN_ROUTE')).toContain('en route');
    expect(chatService.buildStatusMessage(order, 'REACHED')).toContain('reached your location');
    expect(chatService.buildStatusMessage(order, 'DELIVERED')).toContain('delivered');
    expect(chatService.buildStatusMessage(order, 'CANCELLED')).toContain('cancelled');
  });

  it('generates a valid PDF invoice file using PDFKit', async () => {
    const orderId = crypto.randomUUID();
    const order = {
      id: orderId,
      type: 'REFILL',
      status: 'DELIVERED',
      amount: 30,
      camperId: null,
      locationLabel: 'Station Road',
      locationLat: 26.9124,
      locationLng: 75.7873,
    };
    const user = {
      name: 'Unit Test User',
      phone: '+919876543210',
      email: 'unit@aquatrack.local',
      depositPaid: true,
      depositBalance: 500,
    };

    const { filePath, invoiceUrl } = await invoiceService.generateInvoicePdf({ order, user });
    expect(invoiceUrl).toBe(`/api/invoices/${orderId}`);
    expect(fs.existsSync(filePath)).toBe(true);

    const buf = await fsp.readFile(filePath);
    expect(buf.slice(0, 5).toString('utf8')).toBe('%PDF-');

    await fsp.rm(filePath, { force: true });
  });
});
