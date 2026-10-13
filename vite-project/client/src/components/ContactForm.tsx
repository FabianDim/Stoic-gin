import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControl,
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

interface ContactFormProps {
  // The receiving endpoint must assess the token with action CONTACT before sending.
  onSubmit?: (data: FormData, recaptchaToken: string) => void | Promise<void>;
}

function ContactForm({ onSubmit }: Readonly<ContactFormProps>) {
  const captcha = useRef<ReCaptchaHandle>(null);
  const submitting = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const data = new FormData(event.currentTarget);
    submitting.current = true;
    setIsSubmitting(true);
    setError(null);
    try {
      if (!captcha.current) throw new Error("reCAPTCHA is not ready. Please try again.");
      const token = await captcha.current.execute();
      // Generate a fresh token for each attempt; tokens are short-lived and single-use.
      if (onSubmit) await onSubmit(data, token);
      else setError("Your message has not been sent. Please contact us directly for now.");
    } catch {
      setError("Unable to submit your message. Please check your connection and try again.");
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <Stack component="form" onSubmit={handleSubmit} spacing={4} sx={{ minWidth: "50vh" }}>
      <FormControl required>
        <InputLabel htmlFor="contact-email">Email</InputLabel>
        <Input id="contact-email" name="email" type="email" required />
      </FormControl>
      <FormControl required>
        <InputLabel htmlFor="contact-name">Name</InputLabel>
        <Input id="contact-name" name="name" required />
      </FormControl>
      <FormControl sx={{ display: "flex" }}>
        <TextField
          name="comment"
          label="Comment"
          multiline
          sx={{ display: "flex" }}
          placeholder="Comment"
        ></TextField>
      </FormControl>
      <FormControl
        required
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
          <Checkbox name="marketing" sx={{ width: "fit-content" }} defaultChecked />
          <Typography>
            *I agree to receiving marketing and promotional materials
          </Typography>
        </Box>
      </FormControl>
      <ReCaptcha ref={captcha} action="CONTACT" />
      {error && <Alert severity="error">{error}</Alert>}
      <Button sx={{ backgroundColor: "Menu" }} type="submit" disabled={isSubmitting}>
        <Typography>{isSubmitting ? "Submitting…" : "Submit"}</Typography>
      </Button>
    </Stack>
  );
}

export default ContactForm;
