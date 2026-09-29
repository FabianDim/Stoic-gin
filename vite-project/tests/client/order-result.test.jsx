import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import OrderSuccessPage from '@/pages/OrderSuccessPage';
import OrderFailurePage from '@/pages/OrderFailurePage';
import { renderShop } from './helpers';

jest.mock('@/pages/DefaultPageLayout', () => ({ children }) => children);

const originalFetch = globalThis.fetch;
const cart = [{ itemId: 1, quantity: 2 }];
const paid = { customerName: 'Alex', customerEmail: 'alex@example.com', amountTotal: 15000, currency: 'aud', paymentStatus: 'paid' };
const renderSuccess = (route = '/order/success?session_id=cs_test') => renderShop(<OrderSuccessPage />, { cart, route });
beforeEach(() => { globalThis.fetch = jest.fn(); });
afterEach(() => { globalThis.fetch = originalFetch; });

test('verifies payment before showing confirmation and clearing the cart', async () => {
  let finish;
  globalThis.fetch.mockReturnValue(new Promise(resolve => { finish = resolve; }));
  renderSuccess();
  expect(screen.getByText('Confirming your checkout details...')).toBeInTheDocument();
  expect(screen.queryByText('Order confirmed')).not.toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('stoic-cart'))).toEqual(cart);
  finish({ ok: true, json: async () => paid });
  expect(await screen.findByText('Order confirmed')).toBeInTheDocument();
  expect(screen.getByText('alex@example.com')).toBeInTheDocument();
  expect(screen.getByText('$150.00')).toBeInTheDocument();
  expect(screen.getByText(/Thank you, Alex/)).toBeInTheDocument();
  expect(localStorage.getItem('stoic-cart')).toBe('[]');
  expect(globalThis.fetch).toHaveBeenCalledWith('/api/shop/success?session_id=cs_test');
  fireEvent.click(screen.getByRole('button', { name: 'Continue shopping' }));
  expect(screen.getByTestId('current-path')).toHaveTextContent('/store');
});

test('does not confirm payment or clear the cart without a session reference', () => {
  renderSuccess('/order/success');
  expect(screen.getByRole('alert')).toHaveTextContent('without a checkout reference');
  expect(screen.queryByText('Order confirmed')).not.toBeInTheDocument();
  expect(globalThis.fetch).not.toHaveBeenCalled();
  expect(JSON.parse(localStorage.getItem('stoic-cart'))).toEqual(cart);
});

test.each(['unpaid', 'no_payment_required', null])('keeps the cart when the status is %s', async paymentStatus => {
  globalThis.fetch.mockResolvedValue({ ok: true, json: async () => ({ ...paid, paymentStatus }) });
  renderSuccess();
  await waitFor(() => expect(screen.queryByText('Confirming your checkout details...')).not.toBeInTheDocument());
  expect(screen.queryByText('Order confirmed')).not.toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('stoic-cart'))).toEqual(cart);
});

test.each(['http', 'network', 'json'])('handles %s verification failures without claiming payment succeeded', async failure => {
  if (failure === 'network') globalThis.fetch.mockRejectedValue(new Error('offline'));
  else globalThis.fetch.mockResolvedValue({ ok: failure !== 'http', json: async () => { throw new Error('bad JSON'); } });
  renderSuccess();
  expect(await screen.findByRole('alert')).toHaveTextContent(/could not/);
  expect(screen.queryByText('Order confirmed')).not.toBeInTheDocument();
  expect(screen.queryByText(/Your payment was completed/)).not.toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('stoic-cart'))).toEqual(cart);
});

test('handles missing customer and amount fields in a paid session', async () => {
  globalThis.fetch.mockResolvedValue({ ok: true, json: async () => ({ customerName: null, customerEmail: null, amountTotal: null, currency: null, paymentStatus: 'paid' }) });
  renderSuccess();
  expect(await screen.findByText('Order confirmed')).toBeInTheDocument();
  expect(screen.getByText(/Thank you for your order/)).toBeInTheDocument();
  expect(screen.queryByText('Receipt')).not.toBeInTheDocument();
  expect(screen.queryByText('Paid')).not.toBeInTheDocument();
});

test('encodes the session reference before sending it to the API', async () => {
  globalThis.fetch.mockResolvedValue({ ok: true, json: async () => paid });
  renderSuccess('/order/success?session_id=cs_test%26extra%3D1');
  await screen.findByText('Order confirmed');
  expect(globalThis.fetch).toHaveBeenCalledWith('/api/shop/success?session_id=cs_test%26extra%3D1');
});

test('ignores an in-flight response after leaving the result page', async () => {
  let finish;
  globalThis.fetch.mockReturnValue(new Promise(resolve => { finish = resolve; }));
  const { unmount } = renderSuccess();
  unmount();
  await act(async () => { finish({ ok: true, json: async () => paid }); });
  expect(JSON.parse(localStorage.getItem('stoic-cart'))).toEqual(cart);
});

test.each([['Return to checkout', '/checkout'], ['Continue shopping', '/store'], ['Home', '/']])(
  'cancelled checkout allows %s without clearing the cart', (name, path) => {
    renderShop(<OrderFailurePage />, { cart, route: '/order/failure' });
    fireEvent.click(screen.getByRole('button', { name }));
    expect(screen.getByTestId('current-path').textContent).toBe(path);
    expect(JSON.parse(localStorage.getItem('stoic-cart'))).toEqual(cart);
  },
);
