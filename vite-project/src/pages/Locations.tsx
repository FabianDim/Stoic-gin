import DefaultLayout from "./DefaultPageLayout";
import { Box, Typography } from "@mui/material";
import MapComponent from "@/components/MapComponent";
import { useJsApiLoader } from "@react-google-maps/api";
import LocationsList from "@/components/LocationsList";
import BuyNowButton from "@/components/BuyNowButton";
import Divider from "@mui/material/Divider";
const libraries: ("places" | "geometry")[] = ["places", "geometry"];
import KeyboardDoubleArrowDownTwoToneIcon from "@mui/icons-material/KeyboardDoubleArrowDownTwoTone";
import { Keyboard } from "@mui/icons-material";

export function Locations() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAP_API_KEY as string;

  const { isLoaded } = useJsApiLoader({
    id: "global-maps-loader",
    googleMapsApiKey: apiKey,
    libraries,
  });

  return (
    <DefaultLayout>
      <Box sx={{ marginTop: "50px", marginBottom: "50px" }}>
        <Typography variant="h2">Where to buy Stoic Spirits</Typography>
      </Box>
      <Box
        sx={{
          display: "flex",
          alignContent: "center",
          justifyContent: "center",
        }}
      >
        <BuyNowButton />
      </Box>
      <Box
        sx={{
          display: "flex",
          alignContent: "center",
          justifyContent: "center",
          minWidth: "100%",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignContent: "center",
            justifyContent: "center",
            margin: "40px",
            minWidth: "100%",
            maxWidth: "fit-content ",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignContent: "center",
              justifyContent: "center",
              margin: "40px",
            }}
          >
            <MapComponent isLoaded={isLoaded} />
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignContent: "center",
            }}
          >
            <KeyboardDoubleArrowDownTwoToneIcon fontSize="large" />
          </Box>

          <Divider sx={{ width: "100%", marginBottom: 5 }}></Divider>
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <LocationsList></LocationsList>
          </Box>
        </Box>
      </Box>
    </DefaultLayout>
  );
}

export default Locations;
