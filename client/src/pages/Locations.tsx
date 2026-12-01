import DefaultLayout from "./DefaultPageLayout";
import { Box, Typography } from "@mui/material";
import MapComponent from "@/components/MapComponent";
import { useJsApiLoader } from "@react-google-maps/api";
import LocationsList from "@/components/LocationsList";
import BuyNowButton from "@/components/BuyNowButton";
import Divider from "@mui/material/Divider";
const libraries: ("places" | "geometry")[] = ["places", "geometry"];
import KeyboardDoubleArrowDownTwoToneIcon from "@mui/icons-material/KeyboardDoubleArrowDownTwoTone";

function GoogleMapsSection({ apiKey }: Readonly<{ apiKey: string }>) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: "global-maps-loader",
    googleMapsApiKey: apiKey,
    libraries,
  });

  if (loadError) {
    return (
      <Typography role="alert">
        The interactive map is currently unavailable. Please use the stockist
        list below.
      </Typography>
    );
  }

  return <MapComponent isLoaded={isLoaded} />;
}

export function Locations() {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAP_API_KEY as string | undefined)?.trim();
  const hasApiKey = Boolean(apiKey && !apiKey.startsWith("replace_with_"));

  return (
    <DefaultLayout>
      <Box sx={{ marginTop: "50px", marginBottom: "5%" }}>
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
            {hasApiKey && apiKey ? (
              <GoogleMapsSection apiKey={apiKey} />
            ) : (
              <Typography role="status">
                The interactive map is currently unavailable. Please use the
                stockist list below.
              </Typography>
            )}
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
