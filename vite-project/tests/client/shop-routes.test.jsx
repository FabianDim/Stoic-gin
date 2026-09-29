import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';
import { renderShop } from './helpers';

// Keep real pages, routing, product controls and cart state. Only decorative
// layout/animation and the external Maps loader are omitted in these tests.
jest.mock('@/pages/DefaultPageLayout', () => ({ children }) => children);
jest.mock('@/components/SlideShow', () => () => null);
jest.mock('@react-google-maps/api', () => ({ useJsApiLoader: () => ({ isLoaded: false }) }));

test.each([
  ['/store', '-Stoic Store-'],
  ['/store/gin', '-Stoic Gin-'],
  ['/checkout', '-Checkout-'],
  ['/order/success', 'Payment verification'],
  ['/order/failure', 'Payment not completed'],
  ['/locations', 'Where to buy Stoic Spirits'],
])('loads the actual page when entered directly at %s', (route, heading) => {
  renderShop(<App />, { route });
  expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
});

test('adds a product from the storefront without leaving the store', () => {
  renderShop(<App />, { route: '/store' });
  fireEvent.click(screen.getByRole('button', { name: /Add to Cart/i }));
  expect(screen.getByTestId('current-path')).toHaveTextContent('/store');
  expect(screen.getByTestId('cart-state')).toHaveTextContent('"itemCount":1');
  fireEvent.click(screen.getByRole('heading', { name: 'Stoic Gin' }));
  expect(screen.getByTestId('current-path')).toHaveTextContent('/store/gin');
});

test('uses the quantity selected on the product page', async () => {
  const user = userEvent.setup();
  renderShop(<App />, { route: '/store/gin' });
  await user.click(screen.getByRole('button', { name: 'Increase' }));
  await user.click(screen.getByRole('button', { name: 'Increase' }));
  await user.click(screen.getByRole('button', { name: /Add to Cart/i }));
  expect(JSON.parse(localStorage.getItem('stoic-cart'))).toEqual([{ itemId: 1, quantity: 3 }]);
});

test('returns from a cancelled payment to checkout with the cart intact', () => {
  const cart = [{ itemId: 1, quantity: 2 }];
  renderShop(<App />, { cart, route: '/order/failure' });
  fireEvent.click(screen.getByRole('button', { name: 'Return to checkout' }));
  expect(screen.getByRole('heading', { name: '-Checkout-' })).toBeInTheDocument();
  expect(screen.getByText('$150.00')).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('stoic-cart'))).toEqual(cart);
});
