import React, { useEffect, useState } from "react";
import { GoogleMap, InfoWindow } from "@react-google-maps/api";
import { bottleShopsOnMap } from "@/constants/StoicLocations";
import LocationSearch from "./LocationSearch";
import { Box } from "@mui/material";
const containerStyle = {
  width: "400px",
  height: "400px",
};

interface Props {
  isLoaded: boolean;
}

function MapComponent({ isLoaded }: Props) {
  const [map, setMap] = React.useState<google.maps.Map | null>(null);
  const [searchBox, setSearchBox] = React.useState<google.maps.places.SearchBox | null>(null);
  const [center, setCenter] = useState({ lat: 0, lng: 0 });
  const [activeMarker, setActiveMarker] = useState({ lat: 0, lng: 0 });
  const [infoWindowContent, setInfoWindowContent] = useState<string | null>(
    null
  );

  const DEFAULT_ADDRESS = "14 Lackey St, Summer Hill NSW";
  const mapId = import.meta.env.VITE_GOOGLE_MAP_ID as string;

  const handleSearchBoxReady = (sb: google.maps.places.SearchBox) => {
    setSearchBox(sb);
  };

  const geocodeHelper = (
    address: string,
    geocoder: google.maps.Geocoder
  ): Promise<google.maps.LatLngLiteral> => {
    return new Promise((resolve, reject) => {
      geocoder.geocode({ address }, (results, status) => {
        if (status === "OK" && results?.[0]) {
          const loc = results[0].geometry.location;
          resolve({
            lat: loc.lat(),
            lng: loc.lng(),
          });
        } else {
          console.error("Failed to geocode:", status);
          reject(status);
        }
      });
    });
  };

  useEffect(() => {
    if (!isLoaded || !map) return;
    const fetchData = async () => {
      const geocoder = new google.maps.Geocoder();
      setCenter(await geocodeHelper(DEFAULT_ADDRESS, geocoder));
      const { AdvancedMarkerElement } = (await google.maps.importLibrary(
        "marker"
      )) as google.maps.MarkerLibrary;

      for (const element of bottleShopsOnMap) {
        try {
          const pos = await geocodeHelper(
            `${element.address}, ${element.suburb}, ${element.state}, ${element.country}`,
            geocoder
          );

          const marker = new AdvancedMarkerElement({
            map,
            position: pos,
            title: element.name,
          });

          marker.addListener("mouseover", () => {
            setActiveMarker(pos);
            setInfoWindowContent(`
              <div>
                <h3>${element.name}</h3>
                <p>${element.address}, ${element.suburb}</p>
              </div>
            `);
          });
        } catch (err) {
          console.error("Failed to geocode:", element.name, err);
        }
      }
    };

    fetchData();
  }, [isLoaded, map]);

  useEffect(() => {
    if (!map || !searchBox) return;
    map?.addListener("bounds_changed", () => {
      searchBox?.setBounds(map.getBounds() as google.maps.LatLngBounds);
    });
  }, [map]);

  const onLoad = React.useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
    mapInstance.setMapTypeId("roadmap");
  }, []);

  const onUnmount = React.useCallback(() => {
    setMap(null);
  }, []);

  return isLoaded ? (
    <Box>
      <><Box sx={{ marginBottom: 5 }}><LocationSearch isLoaded={isLoaded} onSearchBoxReady={handleSearchBoxReady} /></Box><GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={10}
        onLoad={onLoad}
        onUnmount={onUnmount}
        options={{ mapId }}
      >
        {activeMarker && infoWindowContent && (
          <InfoWindow
            position={activeMarker}
            onCloseClick={() => {
              setActiveMarker({ lat: 0, lng: 0 });
              setInfoWindowContent(null);
            }}
          >
            <div dangerouslySetInnerHTML={{ __html: infoWindowContent }} />
          </InfoWindow>
        )}
      </GoogleMap></>
    </Box>
  ) : (
    <></>
  );
}

export default React.memo(MapComponent);
