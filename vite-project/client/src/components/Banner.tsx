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
import { useNavigate, useLocation } from "react-router-dom";
import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import BuyNowButton from "./BuyNowButton";
import ShoppingCart from "@/components/cart/ShoppingCart";
import type { CartHoverDetails } from "@/Interfaces/ProductInterfaces";
import { mapLocallyStoredCartToHover } from "@/Mappers/CartMapper";
import { useCart } from "@/components/functional/CartContext";

function Banner() {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const isLanding = location.pathname === "/";

  const { cart, itemCount } = useCart();

  // FIX: resize listener should be inside useEffect + cleaned up
  const [windowSmall, setWindowSmall] = useState(false);
  useEffect(() => {
    const handler = () => setWindowSmall(window.innerWidth < 1158);
    handler();
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  // IMPORTANT: your current cartItems state never updates when cart changes.
  // This makes it update correctly.
  const cartItems: CartHoverDetails[] = useMemo(() => {
    return cart.map((element: any) =>
      mapLocallyStoredCartToHover(element, element.quantity),
    );
  }, [cart]);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => setAnchorEl(null);
  const open = Boolean(anchorEl);

  const animation = {
    initial: { opacity: 0 },
    whileInView: { opacity: 1 },
    transition: { duration: 1, delay: 0 },
    viewport: { once: true },
  };

  const appBarSx = isLanding
    ? {
        backgroundColor: { xs: "#243B3D", lg: "transparent" },
        color: "white",
        position: "absolute" as const,
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1200,
      }
    : {
        backgroundColor: "white",
        position: "static" as const,
        color: "black",
        boxShadow: 1,
      };

  // Common button style that changes per page
  const navButtonSx = isLanding ? { color: "white" } : { color: "#2B2B2B" };

  const titleColor = isLanding ? "white" : "black";

  return (
    <Box>
      <AppBar elevation={0} sx={appBarSx}>
        <motion.div
          initial={animation.initial}
          whileInView={animation.whileInView}
          transition={animation.transition}
          viewport={animation.viewport}
        >
          <Toolbar
            variant="dense"
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
              gap: 1,
              flexWrap: "nowrap",
            }}
          >
            <Box display="flex" sx={{ alignContent: "center", flexShrink: 0 }}>
              <IconButton
                disableRipple
                sx={{
                  gap: "10px",
                  alignContent: "center",
                  color: titleColor,
                  paddingLeft: 0,
                  paddingRight: 0,
                  ":hover": {
                    color: isLanding ? "rgba(255,255,255,0.75)" : "grey",
                  },
                }}
                onClick={() => navigate("/")}
              >
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: "bold",
                    alignContent: "center",
                    color: titleColor,
                    fontSize: { xs: "1.2rem", sm: "1.6rem", md: "2rem" },
                    whiteSpace: "nowrap",
                  }}
                >
                  Stoic Spirits
                </Typography>
              </IconButton>
            </Box>

            {/* Mobile */}
            <Box sx={{ display: { xs: "flex", lg: "none" }, flexShrink: 0 }}>
              <Button
                sx={navButtonSx}
                onClick={handleClick}
                aria-controls={open ? "mobile-navigation" : undefined}
                aria-haspopup="true"
                aria-expanded={open ? "true" : undefined}
              >
                Menu
              </Button>
              <Menu
                id="mobile-navigation"
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                slotProps={{ paper: { sx: { backgroundColor: "white", color: "#2B2B2B" } } }}
              >
                <MenuItem onClick={() => navigate("/")}>Home</MenuItem>
                <MenuItem onClick={() => navigate("/locations")}>
                  Be Stoic At
                </MenuItem>
                <MenuItem onClick={() => navigate("/connect")}>
                  Connect
                </MenuItem>
                <MenuItem onClick={() => { navigate("/silver-muse"); handleClose(); }}>
                  Silver Muse Blog
                </MenuItem>
                <MenuItem onClick={() => navigate("/")}>More...</MenuItem>
                <MenuItem onClick={() => { navigate("/store"); handleClose(); }}>
                  Buy Now
                </MenuItem>
              </Menu>
            </Box>

            {/* Desktop */}
            <Box
              sx={{
                display: { xs: "none", lg: "flex" },
                flexDirection: "row",
                overflow: "hidden",
                gap: 3,
                alignItems: "center",
                justifyContent: "center",
                flex: 1,
                minWidth: 0,
              }}
            >
              <Button onClick={() => navigate("/")} sx={navButtonSx}>
                Home
              </Button>
              <Button onClick={() => navigate("/locations")} sx={navButtonSx}>
                Be Stoic At
              </Button>
              <Button onClick={() => navigate("/connect")} sx={navButtonSx}>
                Connect
              </Button>
              <Button onClick={() => navigate("/silver-muse")} sx={navButtonSx}>
                Silver Muse Blog
              </Button>

              {windowSmall ? (
                <Button onClick={() => navigate("/store")} sx={navButtonSx}>
                  Buy Now
                </Button>
              ) : (
                <BuyNowButton />
              )}
            </Box>

            <Box sx={{ flexShrink: 0 }}>
              <ShoppingCart cartItems={cartItems} itemCount={itemCount} />
            </Box>
          </Toolbar>
        </motion.div>
      </AppBar>
    </Box>
  );
}

export default Banner;
