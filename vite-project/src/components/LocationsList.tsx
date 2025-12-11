import { AccordionDetails, Box, Typography } from "@mui/material";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { bottleShopsOnMap } from "@/constants/StoicLocations";
import { h6 } from "framer-motion/client";
export function LocationLists() {
  return (
    <Box
      sx={{
        maxWidth: "50%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignContent: "center",
      }}
    >
      {Object.values(bottleShopsOnMap).map((shop) => (
        <Accordion key={shop.id}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography marginRight={1} variant="h6">{`${
              shop.name ?? ""
            },`}</Typography>
            <Typography fontWeight={"bold"} variant="h6">
              {" "}
              {`${shop.suburb ?? ""}`}
            </Typography>
          </AccordionSummary>
          <AccordionDetails
            sx={{ alignItems: "flex-start", display: "flex" }}
          >{`${shop.address ?? ""}, ${shop.suburb}, ${shop.postcode}, ${
            shop.state
          }`}</AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
}

export default LocationLists;
