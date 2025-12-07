import { type CSSProperties, type JSX, memo } from "react";
import PropTypes from "prop-types";
import { GoogleMap, StandaloneSearchBox } from "@react-google-maps/api";
import { Box, TextField } from "@mui/material";

const onClick = (e: google.maps.MapMouseEvent) => {
  console.log("onClick args: ", e);
};

interface LocationSearchProp {
  isLoaded: boolean;
}

function LocationSearch({
  isLoaded,
}: Readonly<LocationSearchProp>): JSX.Element {
  if (!isLoaded) {
    return <></>;
  }
  return (
    <Box className="map">
      <Box className="map-container">
        <TextField
          id="search-box"
          label="Search your postcode or address."
          variant="outlined"
          sx={{ width: "100%" }}
        />
      </Box>
    </Box>
  );
}
export default memo(LocationSearch);
