import {
  Box,
  Button,
  Typography,
  FormControl,
  InputLabel,
  Input,
  Stack,
  TextField,
} from "@mui/material";
import DefaultLayout from "./DefaultPageLayout";
import { useNavigate } from "react-router-dom";
import BrickWall from "@/assets/BrickWall.jpg";
import ContactForm from "@/components/ContactForm";

function ConnectToUs() {
  const nav = useNavigate();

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
          onClick={() => {
            nav("/locations");
          }}
        >
          Find the Stoic
        </Button>

        <Box
          sx={{
            display: "flex",
            marginTop: "5%",
            gap: 15,
            justifyContent: "center",
          }}
          flexDirection={{ xs: "column", md: "row" }}
        >
          <Box component="img" src={BrickWall} alt="Stoic gin in old wall" />
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
            }}
          >
            <Typography variant="h4" sx={{ marginBottom: 2 }}>
              Keep In Touch
            </Typography>
            <ContactForm />
          </Box>
        </Box>
      </Box>
    </DefaultLayout>
  );
}
export default ConnectToUs;
