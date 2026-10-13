let loadRecaptcha;
let executeRecaptcha;

beforeEach(() => {
  jest.resetModules();
  jest.useFakeTimers();
  delete window.grecaptcha;
  delete process.env.VITE_GOOGLE_RECAPTCHA_CLIENT_ID;
  ({ loadRecaptcha, executeRecaptcha } = require('@/components/authentication/recaptchaEnterprise'));
});

afterEach(() => {
  document.querySelectorAll('script[src*="recaptcha/enterprise.js"]').forEach(script => script.remove());
  delete window.grecaptcha;
  jest.useRealTimers();
});

test('shares the script load and waits for Enterprise readiness before executing', async () => {
  let ready;
  const execute = jest.fn().mockResolvedValue('fresh-token');
  const first = loadRecaptcha();
  expect(loadRecaptcha()).toBe(first);
  const token = executeRecaptcha('CONTACT');
  const scripts = document.querySelectorAll('script[src*="recaptcha/enterprise.js"]');
  expect(scripts).toHaveLength(1);
  expect(scripts[0].src).toContain('render=6LcdvdYtAAAAAEbJsLS6QIgsfnxXN7IGoTA-1tNk');
  window.grecaptcha = { enterprise: { ready: callback => { ready = callback; }, execute } };
  scripts[0].dispatchEvent(new Event('load'));
  expect(execute).not.toHaveBeenCalled();
  ready();
  await expect(token).resolves.toBe('fresh-token');
  expect(execute).toHaveBeenCalledWith('6LcdvdYtAAAAAEbJsLS6QIgsfnxXN7IGoTA-1tNk', { action: 'CONTACT' });
  await executeRecaptcha('CONTACT');
  expect(execute).toHaveBeenCalledTimes(2);
});

test('allows retry after a blocked script', async () => {
  const first = loadRecaptcha();
  const rejected = expect(first).rejects.toThrow('Unable to load reCAPTCHA');
  document.querySelector('script[src*="recaptcha/enterprise.js"]').dispatchEvent(new Event('error'));
  await rejected;
  const retry = loadRecaptcha();
  expect(retry).not.toBe(first);
  const enterprise = { ready: callback => callback(), execute: jest.fn() };
  window.grecaptcha = { enterprise };
  document.querySelector('script[src*="recaptcha/enterprise.js"]').dispatchEvent(new Event('load'));
  await expect(retry).resolves.toBe(enterprise);
});

test('times out if the script never loads', async () => {
  const result = expect(loadRecaptcha()).rejects.toThrow('Unable to load reCAPTCHA');
  await jest.advanceTimersByTimeAsync(15000);
  await result;
  expect(document.querySelector('script[src*="recaptcha/enterprise.js"]')).toBeNull();
});

test('times out if token generation never completes', async () => {
  window.grecaptcha = { enterprise: {
    ready: callback => callback(),
    execute: () => new Promise(() => {}),
  } };
  const result = expect(executeRecaptcha('CONTACT')).rejects.toThrow('reCAPTCHA timed out');
  await jest.advanceTimersByTimeAsync(15000);
  await result;
});
