import {
  AppBar,
  Box,
  Button,
  IconButton,
  Toolbar,
  Typography,
} from "@mui/material";
import ShoppingCartTwoToneIcon from "@mui/icons-material/ShoppingCartTwoTone";
import StoicLogo from "../assets/StoicLogo.png";
import { useNavigate } from "react-router-dom";

function Banner() {
  const navigate = useNavigate();
  return (
    <Box>
      <AppBar position="static">
        <Toolbar variant="dense" sx={{ justifyContent: "space-between" }}>
          <Box display={"flex"} sx={{ alignContent: "center" }}>
            <IconButton
              disableRipple
              sx={{ gap: "10px", alignContent: "center", color: "black" }}
            >
              <Box
                component="img"
                src={StoicLogo}
                alt="Stoic Spirits logo"
                sx={{ height: 40, width: "auto" }}
              />

              <Typography
                variant="h4"
                sx={{ fontWeight: "bold", alignContent: "center" }}
              >
                Stoic Spirits
              </Typography>
            </IconButton>
          </Box>
          {/*Mobile*/}
          <Box sx={{ display: { xs: "flex", md: "none" } }}>
            <Button sx={{ color: "#2B2B2B" }}>Menu</Button>
          </Box>

          {/* Desktop */}
          <Box
            sx={{
              display: { xs: "none", md: "flex", gap: "20px" },
              flexDirection: { sm: "column", md: "row" },
            }}
          >
            <Button
              onClick={() => {
                navigate("/");
              }}
              sx={{ color: "#2B2B2B" }}
            >
              Home
            </Button>
            <Button
              onClick={() => {
                navigate("/locations");
              }}
              sx={{ color: "#2B2B2B" }}
            >
              Be Stoic At
            </Button>
            <Button sx={{ color: "#2B2B2B" }}>Connect</Button>
            <Button sx={{ color: "#2B2B2B" }}>Vodka</Button>
            <Button sx={{ color: "#2B2B2B" }}>Why Stoic?</Button>
            <Button sx={{ color: "#2B2B2B" }}>More...</Button>
          </Box>
          <Box sx={{ flexGrow: 0, display: { md: "flex" } }}>
            <IconButton sx={{ padding: "9px" }}>
              <ShoppingCartTwoToneIcon fontSize="large" />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>
    </Box>
  );
}
export default Banner;
