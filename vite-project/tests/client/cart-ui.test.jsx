import { fireEvent, screen, waitFor } from '@testing-library/react';
import ItemCard from '@/components/Item-Card';
import ShoppingCart from '@/components/cart/ShoppingCart';
import { useCart } from '@/components/functional/CartContext';
import { mapLocallyStoredCartToHover } from '@/Mappers/CartMapper';
import { renderShop } from './helpers';

function LiveCart() {
  const { cart, itemCount } = useCart();
  return <ShoppingCart itemCount={itemCount} cartItems={cart.map(item => mapLocallyStoredCartToHover(item, item.quantity))} />;
}

// Popover checks layout; jsdom otherwise gives every element a zero-size box.
beforeEach(() => {
  jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ x: 0, y: 0, top: 0, left: 0, right: 100, bottom: 30, width: 100, height: 30, toJSON() {} });
});

test('adds the selected product without triggering card navigation', () => {
  const navigate = jest.fn();
  const { container } = renderShop(<ItemCard title="Stoic Gin" itemId={1} location="/store/gin" onClick={navigate} />);
  // The full-width wrapper includes the grey area outside the white card.
  fireEvent.click(container.firstElementChild);
  expect(navigate).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: /Add to Cart/i }));
  expect(screen.getByRole('alert')).toHaveTextContent('Added to cart!');
  expect(navigate).not.toHaveBeenCalled();
  expect(screen.getByTestId('cart-state')).toHaveTextContent('"itemCount":1');
  fireEvent.click(screen.getByText('Stoic Gin'));
  expect(navigate).toHaveBeenCalledWith('/store/gin');
});

test('shows an empty cart without offering checkout', () => {
  renderShop(<LiveCart />);
  fireEvent.click(screen.getByRole('button', { name: 'Shopping cart' }));
  expect(screen.getByText('Empty Cart')).toBeInTheDocument();
  expect(screen.getByText('$0.00')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'CHECKOUT' })).not.toBeInTheDocument();
});

test('calculates the cart subtotal and navigates to checkout', () => {
  renderShop(<LiveCart />, { cart: [{ itemId: 1, quantity: 3 }] });
  fireEvent.click(screen.getByRole('button', { name: 'Shopping cart' }));
  expect(screen.getByText('3 x $70')).toBeInTheDocument();
  expect(screen.getByText('$210.00')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'CHECKOUT' }));
  expect(screen.getByTestId('current-path')).toHaveTextContent('/checkout');
});

test('removes a product and updates the saved cart and popup', () => {
  renderShop(<LiveCart />, { cart: [{ itemId: 1, quantity: 2 }] });
  fireEvent.click(screen.getByRole('button', { name: 'Shopping cart' }));
  fireEvent.click(screen.getByRole('button', { name: 'Remove Stoic Gin from cart' }));
  expect(screen.getByText('Empty Cart')).toBeInTheDocument();
  expect(localStorage.getItem('stoic-cart')).toBe('[]');
});

test('caps the cart badge at 99+ and closes the popup', async () => {
  renderShop(<LiveCart />, { cart: [{ itemId: 1, quantity: 100 }] });
  expect(screen.getByText('99+')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Shopping cart' }));
  fireEvent.click(screen.getByRole('button', { name: 'Close cart' }));
  await waitFor(() => expect(screen.queryByText('Subtotal:')).not.toBeInTheDocument());
});
