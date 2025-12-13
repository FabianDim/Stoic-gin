// LocationSearch.tsx
import { useEffect, useRef } from "react";
import { Box } from "@mui/material";

interface LocationSearchProps {
  isLoaded: boolean;
  onPlaceSelected: (place: any) => void;
}

function LocationSearch({
  isLoaded,
  onPlaceSelected,
}: Readonly<LocationSearchProps>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetRef = useRef<any>(null);

  useEffect(() => {
    if (!isLoaded || !containerRef.current) return;

    if (widgetRef.current) return;
    const pac = new (google.maps.places as any).PlaceAutocompleteElement({});
    pac.style.display = "block";
    pac.style.width = "100%";
    pac.style.backgroundColor = "Menu";

    try {
      (pac as any).placeholder = "Find a stockist";
    } catch {}

    containerRef.current.appendChild(pac);
    widgetRef.current = pac;

    const handleSelect = async (event: any) => {
      const prediction = event.placePrediction;
      if (!prediction) return;

      const place = prediction.toPlace();

      // Fetch the fields you actually care about
      await place.fetchFields({
        fields: ["displayName", "formattedAddress", "location"],
      });

      onPlaceSelected(place);
    };

    pac.addEventListener("gmp-select", handleSelect);

    // Cleanup on unmount
    return () => {
      if (widgetRef.current) {
        widgetRef.current.removeEventListener("gmp-select", handleSelect);
        widgetRef.current.remove();
        widgetRef.current = null;
      }
    };
  }, [isLoaded, onPlaceSelected]);

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 300,
        minWidth: 300,
      }}
    >
      <div ref={containerRef} />
    </Box>
  );
}

export default LocationSearch;
