import { Box, Button, Typography } from "@mui/material";
import DefaultLayout from "./DefaultPageLayout";

function ConnectToUs() {
  return (
    <DefaultLayout>
      <Box
        sx={{
          display: "flex",
          alignContent: "center",
          marginTop: "4%",
          flexDirection: "column",
        }}
      >
        <Box>
          <Typography variant="h2">-With You in Spirit-</Typography>
          <Typography sx={{ marginTop: "2%" }} variant="h4">
            Get your stoic on
          </Typography>
        </Box>
        <Button
          sx={{
            marginTop: "3%",
            maxWidth: "15%",
            backgroundColor: "menu",
            alignSelf: "center",
          }}
        >
          Find the Stoic
        </Button>
      </Box>
    </DefaultLayout>
  );
}
export default ConnectToUs;
