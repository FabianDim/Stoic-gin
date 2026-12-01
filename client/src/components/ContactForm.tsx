import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  Input,
  InputLabel,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ReCaptcha from './authentication/ReCaptcha';
import type { ReCaptchaHandle } from './authentication/ReCaptcha';
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { getApiUrl } from "@/constants/APIConstants";

async function submitContact(data: FormData, recaptchaToken: string) {
  const response = await fetch(getApiUrl("/api/contact"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: data.get("email"), name: data.get("name"), comment: data.get("comment"),
      marketing: data.get("marketing") === "on", recaptchaToken,
    }),
    signal: AbortSignal.timeout(20000),
  }).catch(() => {
    throw new Error("Unable to reach the server to confirm your submission. Please try again.");
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.success !== true) {
    throw new Error(result.error ?? "Your message could not be saved. Please try again later.");
  }
}

interface ContactFormProps {
  // The receiving endpoint must assess the token with action CONTACT before sending.
  onSubmit?: (data: FormData, recaptchaToken: string) => void | Promise<void>;
}

function ContactForm({ onSubmit }: Readonly<ContactFormProps>) {
  const captcha = useRef<ReCaptchaHandle>(null);
  const submitting = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    submitting.current = true;
    setIsSubmitting(true);
    setError(null);
    setSuccess(false);
    try {
      if (!captcha.current) throw new Error("reCAPTCHA is not ready. Please try again.");
      const token = await captcha.current.execute();
      // Generate a fresh token for each attempt; tokens are short-lived and single-use.
      await (onSubmit ?? submitContact)(data, token);
      setSuccess(true);
      form.reset();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to submit your message. Please try again.");
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <Stack component="form" onSubmit={handleSubmit} spacing={4} sx={{ width: "100%", maxWidth: 560 }}>
      <FormControl required>
        <InputLabel htmlFor="contact-email">Email</InputLabel>
        <Input id="contact-email" name="email" type="email" required inputProps={{ maxLength: 254 }} />
      </FormControl>
      <FormControl required>
        <InputLabel htmlFor="contact-name">Name</InputLabel>
        <Input id="contact-name" name="name" required inputProps={{ maxLength: 120 }} />
      </FormControl>
      <FormControl sx={{ display: "flex" }}>
        <TextField
          name="comment"
          label="Comment"
          multiline
          sx={{ display: "flex" }}
          placeholder="Comment"
          slotProps={{ htmlInput: { maxLength: 5000 } }}
        ></TextField>
      </FormControl>
      <FormControl
        sx={{
          display: "flex",
          justifyItems: "center",
          alignItems: "center",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyItems: "center",
            alignItems: "center",
          }}
        >
          <FormControlLabel
            control={<Checkbox name="marketing" defaultChecked />}
            label="I agree to receive marketing and promotional materials (optional)"
          />
        </Box>
      </FormControl>
      <ReCaptcha ref={captcha} action="CONTACT" onError={setError} />
      {error && <Alert severity="error">{error}</Alert>}
      {success && <Alert severity="success">Thank you. Your message has been received.</Alert>}
      <Button sx={{ backgroundColor: "Menu" }} type="submit" disabled={isSubmitting}>
        <Typography>{isSubmitting ? "Submitting…" : "Submit"}</Typography>
      </Button>
    </Stack>
  );
}

export default ContactForm;
