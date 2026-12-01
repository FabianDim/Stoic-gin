import { render } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { CartProvider } from '@/components/functional/CartContext';
import { useCart } from '@/components/functional/useCart';

export function CartState() {
  const { cart, itemCount } = useCart();
  return <output data-testid="cart-state">{JSON.stringify({ cart, itemCount })}</output>;
}

function CurrentPath() {
  const { pathname } = useLocation();
  return <output data-testid="current-path">{pathname}</output>;
}

export function renderShop(ui, { cart = [], route = '/' } = {}) {
  localStorage.setItem('stoic-cart', JSON.stringify(cart));
  return render(
    <MemoryRouter initialEntries={[route]}>
      <CartProvider>{ui}<CartState /><CurrentPath /></CartProvider>
    </MemoryRouter>,
  );
}
