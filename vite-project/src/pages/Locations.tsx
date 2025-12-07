import DefaultLayout from "./DefaultPageLayout";
import { Box, Typography } from "@mui/material";
import MapComponent from "@/components/MapComponent";
import LocationSearch from "@/components/LocationSearch";
import { useJsApiLoader } from "@react-google-maps/api";
const libraries: "places"[] = ["places"];

export function Locations() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAP_API_KEY as string;

  const { isLoaded } = useJsApiLoader({
    id: "global-maps-loader",
    googleMapsApiKey: apiKey,
    libraries,
  });

  return (
    <DefaultLayout>
      <Box sx={{ marginTop: "100px" }}>
        <Typography variant="h2">Where to buy Stoic Spirits</Typography>
      </Box>
      <Box
        sx={{
          display: "flex",
          alignContent: "center",
          justifyContent: "center",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignContent: "center",
            justifyContent: "center",
            margin: "40px",
            maxWidth: "fit-content ",
          }}
        >
          <LocationSearch isLoaded={isLoaded} />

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
        </Box>
      </Box>
    </DefaultLayout>
  );
}

export default Locations;
