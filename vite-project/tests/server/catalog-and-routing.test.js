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
