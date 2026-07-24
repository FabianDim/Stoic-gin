import {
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
import { useState } from "react";
import ReCaptcha from './authentication/ReCaptcha';
function ContactForm() {
  const [isSelected, setIsSelected] = useState(false);
  return (
    <Stack spacing={4} sx={{ minWidth: "50vh" }}>
      <FormControl required>
        <InputLabel sx={{}}>Email</InputLabel>
        <Input />
      </FormControl>
      <FormControl required>
        <InputLabel>Name</InputLabel>
        <Input />
      </FormControl>
      <FormControl sx={{ display: "flex" }}>
        <TextField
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
        <Box sx={{ display: "flex", alignItems: "left" }}>
          {" "}
          <ReCaptcha />
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyItems: "center",
            alignItems: "center",
          }}
        >
          <Checkbox sx={{ width: "fit-content" }} defaultChecked />
          <Typography>
            *I agree to receiving marketing and promotional materials
          </Typography>
        </Box>
      </FormControl>
      <Button sx={{ backgroundColor: "Menu" }} type="submit">
        <Typography>Submit</Typography>
      </Button>
    </Stack>
  );
}

export default ContactForm;
