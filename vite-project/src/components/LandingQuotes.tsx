import {
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Typography,
} from "@mui/material";

interface LandingQuoteProp {
  body: string;
}

function LandingQuote(quote: Readonly<LandingQuoteProp>) {
  const { body } = quote;
  return (
    <Box sx={{ padding: "20px 0px 20px 0px" }}>
      <Typography
        variant="h3"
        sx={{
          boxShadow: "0 2px grey",
          padding: "0px 0px 40px 0px",
          color: "rgb(36, 103, 141)",
        }}
      >
        {body}
      </Typography>
    </Box>
  );
}
export default LandingQuote;
