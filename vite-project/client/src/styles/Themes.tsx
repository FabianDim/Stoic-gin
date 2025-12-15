import { createTheme } from "@mui/material";

export const theme = createTheme({
  palette: {
    primary: {
      main: "#FFFFFF",
    },
    secondary: {
      main: "#907777ff",
    },
    background: {
      default: "#D4D4D4",
    },
    text: {
      primary: "#2B2B2B",
    },
  },
  typography: {
    fontFamily: `"Plus Jakarta Sans", "Helvetica", sans-serif`,
    fontSize: 16,

    h1: {
      fontFamily: `"Instrument Serif", serif`,
    },
    h2: {
      fontFamily: `"Instrument Serif", serif`,
    },
    h3: {
      fontFamily: `"Instrument Serif", serif`,
    },
    h4: {
      fontFamily: `"Instrument Serif", serif`,
    },
    h5: {
      fontFamily: `"Instrument Serif", serif`,
    },
    h6: {
      fontFamily: `"Instrument Serif", serif`,
    },
  },
});
