// LocationSearch.tsx
import { useEffect, useRef } from "react";
import TextField from "@mui/material/TextField";

interface LocationSearchProps {
  isLoaded: boolean;
  onSearchBoxReady: (sb: google.maps.places.SearchBox) => void;
}

function LocationSearch({ isLoaded, onSearchBoxReady }: LocationSearchProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isLoaded || !inputRef.current) return;

    const searchBox = new google.maps.places.SearchBox(inputRef.current, {

    });

    onSearchBoxReady(searchBox);

    return () => {
      google.maps.event.clearInstanceListeners(searchBox);
    };
  }, [isLoaded]);

  return (
    <TextField
      fullWidth
      label="Find a stockist"
      variant="outlined"
      inputRef={inputRef}
      sx={{
        maxWidth: 400,
        "& .MuiOutlinedInput-root": {
          borderRadius: 3,
        },
      }}
    />
  );
}

export default LocationSearch;
