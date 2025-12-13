import {
  AppBar,
  Box,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from "@mui/material";
import ShoppingCartTwoToneIcon from "@mui/icons-material/ShoppingCartTwoTone";
import StoicLogo from "../assets/StoicLogo.png";
import { useNavigate } from "react-router-dom";
import React from "react";

function Banner() {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const navigate = useNavigate();
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  const open = Boolean(anchorEl);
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
            <Button
              sx={{ color: "#2B2B2B" }}
              aria-controls={open ? "demo-positioned-menu" : undefined}
              aria-haspopup="true"
              aria-expanded={open ? "true" : undefined}
              onClick={handleClick}
            >
              Menu
            </Button>
            <Menu open={open} anchorEl={anchorEl} onClose={handleClose}>
              <MenuItem onClick={() => navigate("/")}>Home</MenuItem>
              <MenuItem onClick={() => navigate("/locations")}>
                Be Stoic At
              </MenuItem>
              <MenuItem onClick={() => navigate("/")}>Connect</MenuItem>
              <MenuItem onClick={() => navigate("/")}>Why Stoic?</MenuItem>
              <MenuItem onClick={() => navigate("/")}>More...</MenuItem>
            </Menu>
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
            <Button onClick={() => navigate("/connect")} sx={{ color: "#2B2B2B" }}>
              Connect
            </Button>
            <Button onClick={() => navigate("/")} sx={{ color: "#2B2B2B" }}>
              Vodka
            </Button>
            <Button onClick={() => navigate("/")} sx={{ color: "#2B2B2B" }}>
              Why Stoic?
            </Button>
            <Button onClick={() => navigate("/")} sx={{ color: "#2B2B2B" }}>
              More...
            </Button>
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
