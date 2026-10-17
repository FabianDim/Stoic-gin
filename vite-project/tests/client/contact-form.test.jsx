import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import ContactForm from "@/components/ContactForm";
import userEvent from "@testing-library/user-event";
import {
  executeRecaptcha,
  loadRecaptcha,
  renderRecaptcha,
} from "@/components/authentication/recaptchaEnterprise";

jest.mock("@/components/authentication/recaptchaEnterprise", () => ({
  loadRecaptcha: jest.fn(),
  executeRecaptcha: jest.fn(),
  renderRecaptcha: jest.fn(),
}));

const originalFetch = globalThis.fetch;
afterAll(() => {
  globalThis.fetch = originalFetch;
});

beforeEach(() => {
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ success: true }),
  });
  loadRecaptcha.mockResolvedValue({});
  renderRecaptcha.mockResolvedValue(jest.fn());
  executeRecaptcha.mockReset();
  executeRecaptcha.mockResolvedValue("fresh-token");
});

function fillForm(onSubmit) {
  render(<ContactForm onSubmit={onSubmit} />);
  fireEvent.change(screen.getByLabelText(/Email/), {
    target: { value: "customer@example.com" },
  });
  fireEvent.change(screen.getByLabelText(/Name/), {
    target: { value: "Customer" },
  });
  fireEvent.change(screen.getByLabelText("Comment"), {
    target: { value: "Hello" },
  });
  return screen.getByRole("button", { name: "Submit" }).closest("form");
}

test("generates tokens only on submit and passes a fresh token with the form data", async () => {
  const onSubmit = jest.fn();
  const form = fillForm(onSubmit);
  expect(executeRecaptcha).not.toHaveBeenCalled();
  fireEvent.submit(form);
  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  expect(executeRecaptcha).toHaveBeenCalledWith("CONTACT");
  const [data, token] = onSubmit.mock.calls[0];
  expect(data.get("email")).toBe("customer@example.com");
  expect(data.get("name")).toBe("Customer");
  expect(data.get("comment")).toBe("Hello");
  expect(token).toBe("fresh-token");
  executeRecaptcha.mockResolvedValueOnce("next-token");
  fireEvent.submit(form);
  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));
  expect(onSubmit.mock.calls[1][1]).toBe("next-token");
});

test("blocks duplicate submits while token generation is pending", async () => {
  let finish;
  executeRecaptcha.mockReturnValue(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  const onSubmit = jest.fn();
  const form = fillForm(onSubmit);
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(executeRecaptcha).toHaveBeenCalledTimes(1);
  expect(onSubmit).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: /Submitting/ })).toBeDisabled();
  await act(async () => finish("fresh-token"));
  expect(onSubmit).toHaveBeenCalledTimes(1);
});

test("does not send on CAPTCHA failure and permits retry", async () => {
  executeRecaptcha.mockRejectedValueOnce(new Error("Google unavailable"));
  const onSubmit = jest.fn();
  const form = fillForm(onSubmit);
  fireEvent.submit(form);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Google unavailable",
  );
  expect(onSubmit).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
  fireEvent.submit(form);
  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
});

test("an incomplete CAPTCHA explains what to do, keeps the message, and does not submit", async () => {
  executeRecaptcha.mockRejectedValueOnce(new Error("Please complete the CAPTCHA before submitting your message."));
  const form = fillForm();
  fireEvent.submit(form);
  expect(await screen.findByRole("alert")).toHaveTextContent("Please complete the CAPTCHA before submitting your message.");
  expect(globalThis.fetch).not.toHaveBeenCalled();
  expect(screen.getByLabelText("Comment")).toHaveValue("Hello");
  expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
  fireEvent.submit(form);
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Your message has been received"));
});

test("posts the form to the API and allows submission without marketing consent", async () => {
  const form = fillForm();
  fireEvent.click(screen.getByRole("checkbox", { name: /marketing/ }));
  fireEvent.submit(form);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Your message has been received",
  );
  expect(globalThis.fetch).toHaveBeenCalledWith(
    "/api/contact",
    expect.objectContaining({
      method: "POST",
      headers: { "Content-Type": "application/json" },
    }),
  );
  expect(JSON.parse(globalThis.fetch.mock.calls[0][1].body)).toEqual({
    name: "Customer",
    email: "customer@example.com",
    comment: "Hello",
    marketing: false,
    recaptchaToken: "fresh-token",
  });
  expect(screen.getByLabelText(/Email/)).toHaveValue("");
  expect(screen.getByLabelText("Comment")).toHaveValue("");
});

test("waits for the API to confirm storage and blocks duplicate requests", async () => {
  let finish;
  globalThis.fetch.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  const form = fillForm();
  fireEvent.submit(form);
  await waitFor(() => expect(globalThis.fetch).toHaveBeenCalledTimes(1));
  fireEvent.submit(form);
  expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  expect(
    screen.queryByText(/Your message has been received/),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Submitting/ })).toBeDisabled();
  await act(async () =>
    finish({ ok: true, json: async () => ({ success: true }) }),
  );
  expect(screen.getByRole("alert")).toHaveTextContent(
    "Your message has been received",
  );
});

test("retains the message after an API failure and retries with a fresh token", async () => {
  globalThis.fetch.mockResolvedValueOnce({
    ok: false,
    json: async () => ({
      error: "Your message could not be saved. Please try again later.",
    }),
  });
  const form = fillForm();
  fireEvent.submit(form);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "could not be saved",
  );
  expect(screen.getByLabelText("Comment")).toHaveValue("Hello");
  expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
  executeRecaptcha.mockResolvedValueOnce("retry-token");
  fireEvent.submit(form);
  await waitFor(() =>
    expect(screen.getByRole("alert")).toHaveTextContent("has been received"),
  );
  expect(
    JSON.parse(globalThis.fetch.mock.calls[1][1].body).recaptchaToken,
  ).toBe("retry-token");
});

test("shows a useful error when the API cannot be reached", async () => {
  globalThis.fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  fireEvent.submit(fillForm());
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Unable to reach the server",
  );
  expect(screen.getByLabelText("Comment")).toHaveValue("Hello");
  expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
});

test("does not report success for an unexpected API response", async () => {
  globalThis.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({}) });
  fireEvent.submit(fillForm());
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "could not be saved",
  );
});

test("requires a name and valid email before requesting a CAPTCHA token", async () => {
  const user = userEvent.setup();
  render(<ContactForm />);
  await user.click(screen.getByRole("button", { name: "Submit" }));
  expect(executeRecaptcha).not.toHaveBeenCalled();
  await user.type(screen.getByLabelText(/Name/), "Customer");
  await user.type(screen.getByLabelText(/Email/), "invalid-email");
  await user.click(screen.getByRole("button", { name: "Submit" }));
  expect(executeRecaptcha).not.toHaveBeenCalled();
  expect(globalThis.fetch).not.toHaveBeenCalled();
});
