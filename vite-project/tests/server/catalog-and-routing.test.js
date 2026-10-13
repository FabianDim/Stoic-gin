import { readFileSync } from 'node:fs';
import path from 'node:path';
import { productsById as frontendProducts } from '../../shared/StoicProducts';
import { productsById as backendProducts } from '../../server/src/constants/products';

test('frontend prices and Stripe products agree with the checkout catalogue', () => {
  for (const product of Object.values(frontendProducts)) {
    if (!product.availableForPurchase) continue;
    expect(backendProducts[product.id]).toEqual({
      itemId: product.id, price: product.price, stripeProductID: product.stripeProductID,
    });
  }
});

test.each(['/checkout', '/order/success', '/order/failure', '/store/gin'])(
  'Vercel routes direct visits to %s through the React entry point', route => {
    const config = JSON.parse(readFileSync(path.join(__dirname, '../../vercel.json'), 'utf8'));
    const rewrite = config.rewrites.find(rule => new RegExp(`^${rule.source}$`).test(route));
    expect(rewrite?.destination).toBe('/index.html');
    expect(readFileSync(path.join(__dirname, '../../index.html'), 'utf8')).toContain('id="root"');
  },
);

test.each(['/api', '/api/create-checkout-session', '/api/shop/success', '/api/missing'])(
  'Vercel does not rewrite API route %s to HTML', route => {
    const config = JSON.parse(readFileSync(path.join(__dirname, '../../vercel.json'), 'utf8'));
    expect(config.rewrites.some(rule => new RegExp(`^${rule.source}$`).test(route))).toBe(false);
  },
);
