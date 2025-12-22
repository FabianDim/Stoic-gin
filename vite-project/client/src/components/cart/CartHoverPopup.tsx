import type { CartHoverDetails } from "@/Interfaces/ProductInterfaces";
import {
  Box,
  Card,
  Popover,
  Typography,
  Divider,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import React from "react";

interface CartHoverProps {
  isEmpty: boolean;
  products?: CartHoverDetails[];
}

function CartHoverPopUp({ isEmpty, products }: Readonly<CartHoverProps>) {
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(
    null
  );

  const open = Boolean(anchorEl);
  const handleClose = () => {
    setAnchorEl(null);
  };
  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={handleClose}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "right",
      }}
    >
      <Card sx={{ display: "flex", flexDirection: "column" }}>
        {isEmpty ? (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <Typography>Empty Cart</Typography>
          </Box>
        ) : (
          <Box>
            <List>
              {products?.map((product) => (
                <ListItem key={product.Title}>
                  <Box>
                    <Box component="img" src={product.Image} />
                    <ListItemText></ListItemText>
                  </Box>
                </ListItem>
              ))}
            </List>
          </Box>
        )}
        <Divider />
      </Card>
    </Popover>
  );
}
export default CartHoverPopUp;
