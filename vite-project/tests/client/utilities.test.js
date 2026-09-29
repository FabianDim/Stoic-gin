import { resolveProductImage } from '@/utilities/resolveProductImage';
import { mapLocallyStoredCartToHover } from '@/Mappers/CartMapper';

test.each([undefined, '', '@/assets/Bottle_photo.png'])('resolves the bundled product image: %s', path => {
  expect(resolveProductImage(path)).toBe('test-image.png');
});

test('preserves other image URLs', () => {
  expect(resolveProductImage('https://example.com/photo.jpg')).toBe('https://example.com/photo.jpg');
});

test('maps stored cart IDs to display details and the requested quantity', () => {
  expect(mapLocallyStoredCartToHover({ itemId: 1 }, 3)).toEqual({
    itemId: 1, amount: 3, title: 'Stoic Gin', price: 70, image: 'test-image.png',
  });
});

test.each([
  [undefined, '/api/shop/success', '/api/shop/success'],
  ['', '/api/shop/success', '/api/shop/success'],
  ['https://api.example///', '/api/shop/success', 'https://api.example/api/shop/success'],
  ['https://api.example', 'api/shop/success', 'https://api.example/api/shop/success'],
])('builds API URLs with base %s and path %s', (base, path, expected) => {
  if (base === undefined) delete process.env.VITE_API_URL;
  else process.env.VITE_API_URL = base;
  jest.isolateModules(() => {
    const { getApiUrl } = require('@/constants/APIConstants');
    expect(getApiUrl(path)).toBe(expected);
  });
});
