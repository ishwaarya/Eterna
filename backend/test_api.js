import assert from 'assert';
import { join } from 'path';
import { tmpdir } from 'os';
import { existsSync, unlinkSync } from 'fs';

const testDbPath = join(tmpdir(), `eterna-test-${Date.now()}.db`);
process.env.DATABASE_PATH = testDbPath;
process.env.SKIP_SERVER_LISTEN = 'true';
process.env.NODE_ENV = 'production';
process.env.FRONTEND_URL = 'https://eterna-storefront.vercel.app';
process.env.ALLOW_VERCEL_PREVIEWS = 'true';

const { default: app } = await import('./server.js');
const { default: db } = await import('./db/database.js');

const PORT = 5055;

const server = app.listen(PORT, async () => {
  console.log(`Test server running on port ${PORT}`);

  try {
    // 1. Public Health check (including DB connectivity)
    const healthRes = await fetch(`http://localhost:${PORT}/api/health`);
    const health = await healthRes.json();
    assert.strictEqual(healthRes.status, 200);
    assert.strictEqual(health.status, 'ok');
    assert.strictEqual(health.database, 'connected');
    assert.strictEqual(health.productCount, 24);
    console.log('1. Health check (/api/health): PASS', health);

    const rootHealthRes = await fetch(`http://localhost:${PORT}/health`);
    assert.strictEqual(rootHealthRes.status, 200);
    console.log('   Health check (/health): PASS');

    const rootRes = await fetch(`http://localhost:${PORT}/`);
    const rootBody = await rootRes.json();
    assert.strictEqual(rootRes.status, 200);
    assert.strictEqual(rootBody.status, 'ok');
    assert.strictEqual(rootBody.message, 'Eterna Backend is running successfully');
    console.log('   Root route (/): PASS', rootBody);

    // 2. CORS check for Vercel origin, Vercel preview origin, and disallowed origin
    const allowedCorsRes = await fetch(`http://localhost:${PORT}/api/products`, {
      headers: { Origin: 'https://eterna-storefront.vercel.app' },
    });
    assert.strictEqual(
      allowedCorsRes.headers.get('access-control-allow-origin'),
      'https://eterna-storefront.vercel.app'
    );
    console.log('2. CORS (configured Vercel origin): PASS');

    const previewCorsRes = await fetch(`http://localhost:${PORT}/api/products`, {
      headers: { Origin: 'https://eterna-git-feature-demo.vercel.app' },
    });
    assert.strictEqual(
      previewCorsRes.headers.get('access-control-allow-origin'),
      'https://eterna-git-feature-demo.vercel.app'
    );
    console.log('   CORS (Vercel preview origin): PASS');

    const blockedCorsRes = await fetch(`http://localhost:${PORT}/api/products`, {
      headers: { Origin: 'https://malicious-site.example.com' },
    });
    assert.strictEqual(blockedCorsRes.status, 403);
    console.log('   CORS (disallowed origin blocked with 403): PASS');

    // 3. Products list
    const products = await allowedCorsRes.json();
    assert.strictEqual(products.length, 24);
    assert.ok(Array.isArray(products[0].colors));
    console.log('3. Products count:', products.length, 'PASS');

    // 4. Categories
    const categories = await fetch(`http://localhost:${PORT}/api/products/categories`).then((r) => r.json());
    assert.strictEqual(categories.length, 6);
    console.log('4. Categories:', categories.length, 'PASS');

    // 5. Single product by slug
    const singleProduct = await fetch(`http://localhost:${PORT}/api/products/aurelia-stiletto`).then((r) => r.json());
    assert.strictEqual(singleProduct.id, 1);
    assert.strictEqual(singleProduct.name, 'Aurelia Stiletto');
    console.log('5. Single product by slug:', singleProduct.name, 'PASS');

    // 6. Validation error check on invalid order payload (Zod v4 issues)
    const invalidOrderRes = await fetch(`http://localhost:${PORT}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const invalidOrderBody = await invalidOrderRes.json();
    assert.strictEqual(invalidOrderRes.status, 400);
    assert.ok(Array.isArray(invalidOrderBody.details) && invalidOrderBody.details.length > 0);
    console.log('6. Order validation (Zod v4 400 + details): PASS');

    // 7. Create Order
    const orderPayload = {
      contact: {
        email: 'priya@example.com',
        phone: '+91 98765 43210',
      },
      shipping: {
        firstName: 'Priya',
        lastName: 'Mehta',
        address: '42 Marine Drive, Apt 7B',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400020',
      },
      shippingMethod: 'Express Delivery',
      cartItems: [
        { id: 1, qty: 1, size: '38', color: '#000000' },
        { id: 2, qty: 1, size: '37', color: '#e8d5a3' },
      ],
    };

    const orderPostRes = await fetch(`http://localhost:${PORT}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });
    const orderRes = await orderPostRes.json();
    assert.strictEqual(orderPostRes.status, 201);
    assert.strictEqual(orderRes.success, true);
    assert.strictEqual(orderRes.subtotal, 18498);
    assert.strictEqual(orderRes.shippingCost, 500);
    assert.strictEqual(orderRes.total, 18998);
    assert.strictEqual(orderRes.items.length, 2);
    console.log('7. Order created:', orderRes.orderNumber, 'PASS');

    // 8. Get orders
    const allOrders = await fetch(`http://localhost:${PORT}/api/orders`).then((r) => r.json());
    const latestOrder = allOrders.find((o) => o.orderNumber === orderRes.orderNumber);
    assert.ok(latestOrder);
    assert.strictEqual(latestOrder.items.length, 2);
    console.log('8. Orders fetched:', allOrders.length, 'orders in DB PASS');

    // 9. Newsletter subscription
    const newsletterRes = await fetch(`http://localhost:${PORT}/api/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'client@eterna.luxury' }),
    }).then((r) => r.json());
    assert.strictEqual(newsletterRes.success, true);
    console.log('9. Newsletter: PASS');

    // 10. Appointment booking
    const appointmentRes = await fetch(`http://localhost:${PORT}/api/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'client@eterna.luxury', city: 'Mumbai', notes: 'Private VIP appointment' }),
    }).then((r) => r.json());
    assert.strictEqual(appointmentRes.success, true);
    console.log('10. Appointment: PASS');

    console.log('\n--- ALL BACKEND PRODUCTION TESTS PASSED ---');
  } catch (err) {
    console.error('Test failed:', err);
    process.exitCode = 1;
  } finally {
    await new Promise((resolveClose) => db.close(() => resolveClose()));
    server.close(() => {
      if (existsSync(testDbPath)) {
        try {
          unlinkSync(testDbPath);
        } catch {}
      }
      process.exit(process.exitCode || 0);
    });
  }
});
