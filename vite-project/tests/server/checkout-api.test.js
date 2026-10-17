import request from 'supertest';
import Stripe from 'stripe';
import { createApp } from '../../server/src/app';
import { productsById } from '../../server/src/constants/products';

jest.mock('stripe', () => Object.assign(jest.fn(), {
  createFetchHttpClient: jest.fn(() => ({})),
}));

const createSession = jest.fn();
const retrieveSession = jest.fn();
const originalEnv = process.env;
let app;

beforeEach(() => {
  process.env = { ...originalEnv, STRIPE_SECRET_KEY: 'sk_test_fake' };
  delete process.env.CLIENT_URL;
  delete process.env.FRONTEND_URL;
  delete process.env.APP_ENV;
  createSession.mockReset().mockResolvedValue({ url: 'https://checkout.stripe.com/test' });
  retrieveSession.mockReset().mockResolvedValue({
    customer_details: { name: 'Test Customer', email: 'test@example.com' },
    amount_total: 15000, currency: 'aud', payment_status: 'paid',
  });
  Stripe.mockImplementation(() => ({
    checkout: { sessions: { create: createSession, retrieve: retrieveSession } },
  }));
  app = createApp();
});

afterEach(() => { process.env = originalEnv; });

const checkout = (body = { cart: [{ itemId: 1, quantity: 2 }] }) =>
  request(app).post('/api/create-checkout-session').send(body);

test('creates an AUD checkout using server prices, not client-supplied prices', async () => {
  const response = await checkout({ cart: [{ itemId: 1, quantity: 2, price: 0.01 }] });
  expect(response.status).toBe(200);
  expect(response.body).toEqual({ url: 'https://checkout.stripe.com/test' });
  expect(createSession).toHaveBeenCalledWith(expect.objectContaining({
    mode: 'payment',
    line_items: [{
      price_data: { currency: 'aud', product: productsById[1].stripeProductID, unit_amount: 7000 },
      quantity: 2,
    }],
    shipping_address_collection: { allowed_countries: ['AU'] },
    shipping_options: [expect.objectContaining({ shipping_rate: expect.any(String) })],
    cancel_url: 'http://localhost:5173/checkout',
    success_url: 'http://localhost:5173/order/success?session_id={CHECKOUT_SESSION_ID}',
  }));
});

test.each([
  [{}, 'https://stoic-gin.example.workers.dev'],
  [{ FRONTEND_URL: 'https://frontend.example///' }, 'https://frontend.example'],
  [{ CLIENT_URL: 'https://client.example/', FRONTEND_URL: 'https://ignored.example' }, 'https://client.example'],
  [{ CLIENT_URL: '', FRONTEND_URL: 'https://frontend.example/' }, 'https://frontend.example'],
  [{ APP_ENV: 'production', CLIENT_URL: '', FRONTEND_URL: '' }, 'https://stoic-gin.example.workers.dev'],
  [{ APP_ENV: 'production', CLIENT_URL: '  ', FRONTEND_URL: '  ' }, 'https://stoic-gin.example.workers.dev'],
])('uses configured return URL or request origin: %j', async (env, expected) => {
  Object.assign(process.env, env);
  const response = await checkout()
    .set('Host', 'stoic-gin.example.workers.dev')
    .set('Origin', 'https://stoic-gin.example.workers.dev');
  expect(response.status).toBe(200);
  expect(createSession).toHaveBeenCalledWith(expect.objectContaining({
    cancel_url: `${expected}/checkout`,
    success_url: `${expected}/order/success?session_id={CHECKOUT_SESSION_ID}`,
  }));
});

test('production returns to the public host when URL overrides are cleared and Origin is absent', async () => {
  Object.assign(process.env, { APP_ENV: 'production', CLIENT_URL: '', FRONTEND_URL: '' });
  const response = await checkout().set('Host', 'shop.example.com');
  expect(response.status).toBe(200);
  expect(createSession).toHaveBeenCalledWith(expect.objectContaining({
    cancel_url: 'https://shop.example.com/checkout',
    success_url: 'https://shop.example.com/order/success?session_id={CHECKOUT_SESSION_ID}',
  }));
});

test.each([{}, { cart: [] }, { cart: null }, { cart: 'invalid' }, { cart: {} }])(
  'rejects missing or empty carts: %j', async body => {
    expect((await checkout(body)).status).toBe(400);
    expect(createSession).not.toHaveBeenCalled();
  },
);

test('rejects a missing request body instead of throwing', async () => {
  expect((await request(app).post('/api/create-checkout-session')).status).toBe(400);
});

test.each([
  { itemId: 999, quantity: 1 }, { itemId: 1, quantity: 0 },
  { itemId: 1, quantity: -2 }, { itemId: 1, quantity: 1.5 },
  { itemId: 1, quantity: 'invalid' }, null, {},
  { itemId: 'toString', quantity: 1 },
])('rejects carts containing only invalid items: %j', async item => {
  expect((await checkout({ cart: [item] })).status).toBe(400);
  expect(createSession).not.toHaveBeenCalled();
});

test('filters invalid entries while retaining valid cart items', async () => {
  const response = await checkout({ cart: [null, { itemId: 999, quantity: 1 }, { itemId: 1, quantity: 3 }] });
  expect(response.status).toBe(200);
  expect(createSession.mock.calls[0][0].line_items).toHaveLength(1);
  expect(createSession.mock.calls[0][0].line_items[0].quantity).toBe(3);
});

test('returns 502 when Stripe omits the checkout URL', async () => {
  createSession.mockResolvedValue({});
  expect((await checkout()).status).toBe(502);
});

test('returns a safe error when Stripe session creation fails', async () => {
  createSession.mockRejectedValue(new Error('private SDK details'));
  const response = await checkout();
  expect(response.status).toBe(500);
  expect(response.body).toEqual({ error: 'Checkout session could not be created.' });
});

test.each(['/api/create-checkout-session', '/api/shop/success?session_id=cs_test']) (
  'reports unconfigured Stripe at %s', async path => {
    delete process.env.STRIPE_SECRET_KEY;
    app = createApp();
    const response = path.includes('create') ? await request(app).post(path).send({ cart: [] }) : await request(app).get(path);
    expect(response.status).toBe(503);
    expect(Stripe).not.toHaveBeenCalled();
  },
);

test('retrieves the session summary without exposing the full Stripe session', async () => {
  const response = await request(app).get('/api/shop/success?session_id=cs_test');
  expect(response.status).toBe(200);
  expect(retrieveSession).toHaveBeenCalledWith('cs_test');
  expect(response.body).toEqual({
    customerName: 'Test Customer', customerEmail: 'test@example.com',
    amountTotal: 15000, currency: 'aud', paymentStatus: 'paid',
  });
});

test('handles Stripe sessions without customer details', async () => {
  retrieveSession.mockResolvedValue({ amount_total: null, currency: null, payment_status: 'unpaid' });
  expect((await request(app).get('/api/shop/success?session_id=cs_test')).body).toEqual({
    customerName: null, customerEmail: null, amountTotal: null, currency: null, paymentStatus: 'unpaid',
  });
});

test.each(['', '?session_id=', '?session_id=a&session_id=b'])('rejects invalid session IDs %s', async query => {
  expect((await request(app).get(`/api/shop/success${query}`)).status).toBe(400);
  expect(retrieveSession).not.toHaveBeenCalled();
});

test('returns 404 for an unknown checkout session', async () => {
  retrieveSession.mockRejectedValue(new Error('not found'));
  expect((await request(app).get('/api/shop/success?session_id=missing')).status).toBe(404);
});

test.each(['https://stoic-gin.example.workers.dev', 'http://localhost:5173'])(
  'permits the approved frontend origin %s', async origin => {
    const response = await request(app).options('/api/create-checkout-session')
      .set('Host', 'stoic-gin.example.workers.dev')
      .set('Origin', origin).set('Access-Control-Request-Method', 'POST');
    expect(response.status).toBe(204);
    expect(response.headers['access-control-allow-origin']).toBe(origin);
  },
);

test('does not allow an unrelated website to call checkout through CORS', async () => {
  const response = await checkout().set('Origin', 'https://unrelated.example');
  expect(response.headers['access-control-allow-origin']).toBeUndefined();
  expect(createSession).not.toHaveBeenCalled();
});

test('rejects malformed JSON before reaching Stripe', async () => {
  const response = await request(app).post('/api/create-checkout-session').type('json').send('{broken');
  expect(response.status).toBe(400);
  expect(createSession).not.toHaveBeenCalled();
});
