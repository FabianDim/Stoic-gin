import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import ContactForm from '@/components/ContactForm';
import { executeRecaptcha, loadRecaptcha } from '@/components/authentication/recaptchaEnterprise';

jest.mock('@/components/authentication/recaptchaEnterprise', () => ({
  loadRecaptcha: jest.fn(),
  executeRecaptcha: jest.fn(),
}));

beforeEach(() => {
  loadRecaptcha.mockResolvedValue({});
  executeRecaptcha.mockReset();
  executeRecaptcha.mockResolvedValue('fresh-token');
});

function fillForm(onSubmit) {
  render(<ContactForm onSubmit={onSubmit} />);
  fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'customer@example.com' } });
  fireEvent.change(screen.getByLabelText(/Name/), { target: { value: 'Customer' } });
  fireEvent.change(screen.getByLabelText('Comment'), { target: { value: 'Hello' } });
  return screen.getByRole('button', { name: 'Submit' }).closest('form');
}

test('generates tokens only on submit and passes a fresh token with the form data', async () => {
  const onSubmit = jest.fn();
  const form = fillForm(onSubmit);
  expect(executeRecaptcha).not.toHaveBeenCalled();
  fireEvent.submit(form);
  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  expect(executeRecaptcha).toHaveBeenCalledWith('CONTACT');
  const [data, token] = onSubmit.mock.calls[0];
  expect(data.get('email')).toBe('customer@example.com');
  expect(data.get('name')).toBe('Customer');
  expect(data.get('comment')).toBe('Hello');
  expect(token).toBe('fresh-token');
  executeRecaptcha.mockResolvedValueOnce('next-token');
  fireEvent.submit(form);
  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));
  expect(onSubmit.mock.calls[1][1]).toBe('next-token');
});

test('blocks duplicate submits while token generation is pending', async () => {
  let finish;
  executeRecaptcha.mockReturnValue(new Promise(resolve => { finish = resolve; }));
  const onSubmit = jest.fn();
  const form = fillForm(onSubmit);
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(executeRecaptcha).toHaveBeenCalledTimes(1);
  expect(onSubmit).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Submitting…' })).toBeDisabled();
  await act(async () => finish('fresh-token'));
  expect(onSubmit).toHaveBeenCalledTimes(1);
});

test('does not send on CAPTCHA failure and permits retry', async () => {
  executeRecaptcha.mockRejectedValueOnce(new Error('Google unavailable'));
  const onSubmit = jest.fn();
  const form = fillForm(onSubmit);
  fireEvent.submit(form);
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to submit your message');
  expect(onSubmit).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
  fireEvent.submit(form);
  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
});

test('does not claim the message was sent when no submission handler exists', async () => {
  fireEvent.submit(fillForm());
  expect(await screen.findByRole('alert')).toHaveTextContent('Your message has not been sent');
});
