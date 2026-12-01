import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'node:util';

Object.assign(globalThis, { TextEncoder, TextDecoder });

beforeEach(() => {
  localStorage.clear();
  delete process.env.VITE_API_URL;
});
