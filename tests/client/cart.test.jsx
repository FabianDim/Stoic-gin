import { act, renderHook } from '@testing-library/react';
import { CartProvider } from '@/components/functional/CartContext';
import { useCart } from '@/components/functional/useCart';

function cartHook() { return renderHook(() => useCart(), { wrapper: CartProvider }); }

test('starts with an empty cart and persists it', () => {
  const { result } = cartHook();
  expect(result.current.cart).toEqual([]);
  expect(result.current.itemCount).toBe(0);
  expect(JSON.parse(localStorage.getItem('stoic-cart'))).toEqual([]);
});

test('adds items, merges repeated products and counts quantities', () => {
  const { result } = cartHook();
  act(() => result.current.addToCart(1));
  act(() => result.current.addToCart(1, 2));
  act(() => result.current.addToCart(2, 4));
  expect(result.current.cart).toEqual([{ itemId: 1, quantity: 3 }, { itemId: 2, quantity: 4 }]);
  expect(result.current.itemCount).toBe(7);
  expect(JSON.parse(localStorage.getItem('stoic-cart'))).toEqual(result.current.cart);
});

test('updates quantities, removes zero quantities, and clears the cart', () => {
  const { result } = cartHook();
  act(() => { result.current.addToCart(1, 2); result.current.addToCart(2, 3); });
  act(() => result.current.setQty(1, 5));
  expect(result.current.itemCount).toBe(8);
  act(() => result.current.setQty(1, 0));
  expect(result.current.cart).toEqual([{ itemId: 2, quantity: 3 }]);
  act(() => result.current.removeFromCart(999));
  expect(result.current.itemCount).toBe(3);
  act(() => result.current.removeFromCart(2));
  expect(result.current.cart).toEqual([]);
  act(() => result.current.addToCart(1));
  act(() => result.current.clearCart());
  expect(localStorage.getItem('stoic-cart')).toBe('[]');
});

test('restores saved items and combines duplicate product IDs', () => {
  localStorage.setItem('stoic-cart', JSON.stringify([{ itemId: '1', quantity: '2' }, { itemId: 1, quantity: 3 }]));
  const { result, unmount } = cartHook();
  expect(result.current.cart).toEqual([{ itemId: 1, quantity: 5 }]);
  unmount();
  expect(cartHook().result.current.itemCount).toBe(5);
});

test.each(['broken json', '{}', 'null', '42'])('recovers from invalid stored data: %s', raw => {
  localStorage.setItem('stoic-cart', raw);
  expect(cartHook().result.current.cart).toEqual([]);
});

test('discards malformed stored items but keeps valid entries', () => {
  localStorage.setItem('stoic-cart', JSON.stringify([
    null, {}, { itemId: 0, quantity: 1 }, { itemId: 1, quantity: -1 },
    { itemId: 1, quantity: 'NaN' }, { itemId: -1, quantity: 1 },
    { itemId: 1, quantity: 1.5 }, { itemId: 1, quantity: 2 },
  ]));
  expect(cartHook().result.current.cart).toEqual([{ itemId: 1, quantity: 2 }]);
});

test.each([[0, 1], [-1, 1], [1, 0], [1, -1], [1, NaN], [1, Infinity], [1, 1.5], [NaN, 1]])(
  'ignores invalid add requests (%s, %s)', (id, quantity) => {
    const { result } = cartHook();
    act(() => result.current.addToCart(id, quantity));
    expect(result.current.cart).toEqual([]);
  },
);

test.each([NaN, Infinity, 1.5])('ignores invalid quantity updates: %s', quantity => {
  const { result } = cartHook();
  act(() => result.current.addToCart(1, 2));
  act(() => result.current.setQty(1, quantity));
  expect(result.current.cart).toEqual([{ itemId: 1, quantity: 2 }]);
});

test('requires CartProvider', () => {
  expect(() => renderHook(() => useCart())).toThrow('useCart must be used inside CartProvider');
});
