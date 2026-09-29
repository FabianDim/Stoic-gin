import { fireEvent, screen, waitFor } from '@testing-library/react';
import Checkout from '@/pages/Checkout';
import { navigateToExternalUrl } from '@/utilities/navigation';
import { renderShop } from './helpers';

jest.mock('@/pages/DefaultPageLayout', () => ({ children }) => children);
jest.mock('@/utilities/navigation', () => ({ navigateToExternalUrl: jest.fn() }));

const originalFetch = globalThis.fetch;
beforeEach(() => { globalThis.fetch = jest.fn(); });
afterEach(() => { globalThis.fetch = originalFetch; });
const renderCheckout = (cart = [{ itemId: 1, quantity: 2 }]) => renderShop(<Checkout />, { cart, route: '/checkout' });
const pay = () => fireEvent.click(screen.getByRole('button', { name: 'Pay with Stripe' }));

test('shows quantity, subtotal, shipping and total', () => {
  renderCheckout();
  expect(screen.getByText('2 items in your cart.')).toBeInTheDocument();
  expect(screen.getByText('Qty 2')).toBeInTheDocument();
  expect(screen.getAllByText('$140.00')).toHaveLength(2);
  expect(screen.getByText('$10.00')).toBeInTheDocument();
  expect(screen.getByText('$150.00')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /PayPal/ })).toBeDisabled();
});

test.each([{ cart: [] }, { cart: [{ itemId: 999, quantity: 1 }] }])('disables checkout without purchasable items: %j', ({ cart }) => {
  renderCheckout(cart);
  expect(screen.getByRole('button', { name: 'Pay with Stripe' })).toBeDisabled();
  expect(screen.getByText(/Your cart is empty/)).toBeInTheDocument();
  expect(globalThis.fetch).not.toHaveBeenCalled();
});

test('submits the cart and redirects to Stripe while preserving the cart', async () => {
  globalThis.fetch.mockResolvedValue({ ok: true, json: async () => ({ url: 'https://checkout.stripe.com/test' }) });
  renderCheckout();
  pay();
  await waitFor(() => expect(navigateToExternalUrl).toHaveBeenCalledWith('https://checkout.stripe.com/test'));
  expect(globalThis.fetch).toHaveBeenCalledWith('/api/create-checkout-session', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cart: [{ itemId: 1, quantity: 2 }] }),
  });
  expect(JSON.parse(localStorage.getItem('stoic-cart'))).toEqual([{ itemId: 1, quantity: 2 }]);
});

test('prevents duplicate submission while awaiting the server', async () => {
  let finish;
  globalThis.fetch.mockReturnValue(new Promise(resolve => { finish = resolve; }));
  renderCheckout();
  pay();
  expect(screen.getByRole('button', { name: 'Redirecting...' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Redirecting...' }));
  expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  finish({ ok: false, status: 500, json: async () => ({ error: 'Please retry.' }) });
  expect(await screen.findByRole('alert')).toHaveTextContent('Please retry.');
  expect(screen.getByRole('button', { name: 'Pay with Stripe' })).toBeEnabled();
});

test.each([
  [{ ok: false, status: 400, json: async () => ({ error: 'Invalid cart.' }) }, 'Invalid cart.'],
  [{ ok: false, status: 502, json: async () => { throw new Error('HTML response'); } }, 'Checkout request failed with status 502'],
  [{ ok: true, status: 200, json: async () => ({}) }, 'Checkout request failed with status 200'],
])('displays API failures and permits retry', async (response, message) => {
  globalThis.fetch.mockResolvedValue(response);
  renderCheckout();
  pay();
  expect(await screen.findByRole('alert')).toHaveTextContent(message);
  expect(navigateToExternalUrl).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Pay with Stripe' })).toBeEnabled();
  globalThis.fetch.mockResolvedValue({ ok: true, json: async () => ({ url: 'https://checkout.stripe.com/retry' }) });
  pay();
  await waitFor(() => expect(navigateToExternalUrl).toHaveBeenCalled());
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('reports a network failure without losing cart contents', async () => {
  globalThis.fetch.mockRejectedValue(new Error('Network unavailable'));
  renderCheckout();
  pay();
  expect(await screen.findByRole('alert')).toHaveTextContent('Network unavailable');
  expect(screen.getByTestId('cart-state')).toHaveTextContent('"itemCount":2');
});

test('returns to the store', () => {
  renderCheckout();
  fireEvent.click(screen.getByRole('button', { name: 'Back to store' }));
  expect(screen.getByTestId('current-path')).toHaveTextContent('/store');
});
