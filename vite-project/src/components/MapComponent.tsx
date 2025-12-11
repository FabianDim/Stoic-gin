import React, { useEffect, useRef, useState } from "react";
import { GoogleMap, InfoWindow } from "@react-google-maps/api";
import { bottleShopsOnMap } from "@/constants/StoicLocations";
import LocationSearch from "./LocationSearch";
import { Box } from "@mui/material";
const containerStyle: React.CSSProperties = {
  width: "200%",
  height: "400px",
  justifySelf: "center",
};

interface Props {
  isLoaded: boolean;
}
function getLatLngLiteral(pos: any): google.maps.LatLngLiteral {
  if (!pos) return { lat: 0, lng: 0 };

  // CASE 1: It's already a LatLngLiteral (numbers)
  if (typeof pos.lat === "number" && typeof pos.lng === "number") {
    return { lat: pos.lat, lng: pos.lng };
  }

  // CASE 2: It's a LatLng (functions)
  if (typeof pos.lat === "function" && typeof pos.lng === "function") {
    return { lat: pos.lat(), lng: pos.lng() };
  }

  // CASE 3: Something weird, fallback
  return { lat: 0, lng: 0 };
}
function MapComponent({ isLoaded }: Props) {
  const [map, setMap] = React.useState<google.maps.Map | null>(null);
  const [searchBox, setSearchBox] =
    React.useState<google.maps.places.Autocomplete | null>(null);
  const [center, setCenter] = useState({ lat: 0, lng: 0 });
  const [activeMarker, setActiveMarker] = useState({ lat: 0, lng: 0 });
  const [infoWindowContent, setInfoWindowContent] = useState<string | null>(
    null
  );
  const [markerLocations] = useState<
    google.maps.marker.AdvancedMarkerElement[]
  >([]);
  const [shopMarker, setShopMarker] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const geocoderRef = useRef<google.maps.Geocoder | null>(null);
  const DEFAULT_ADDRESS = "14 Lackey St, Summer Hill NSW";
  const mapId = import.meta.env.VITE_GOOGLE_MAP_ID as string;

  useEffect(() => {
    if (!isLoaded || globalThis.window === undefined) return;
    if (!globalThis.google) return;

    geocoderRef.current ??= new globalThis.google.maps.Geocoder();
  }, [isLoaded]);

  const handlePlaceSelected = async (lat: any, lng: any) => {
    if (!lat || !lng || !globalThis.google) return;
    let shortestDistance: number = Number.MAX_SAFE_INTEGER;
    let closestMarker: google.maps.marker.AdvancedMarkerElement | undefined;
    for (const element of markerLocations) {
      const location = {
        lat: element.position?.lat ?? 0,
        lng: element.position?.lng ?? 0,
      } as google.maps.LatLngLiteral;

      if (location.lat === 0 || location.lng === 0 || element === undefined) {
        continue;
      }
      let distance = google.maps.geometry.spherical.computeDistanceBetween(
        { lat, lng } as google.maps.LatLngLiteral,
        location
      );

      if (distance < shortestDistance) {
        shortestDistance = distance;
        console.log(shortestDistance);
        closestMarker = element;
      }
    }

    if (!closestMarker) {
      return;
    }
    const markerLatLng = getLatLngLiteral(closestMarker?.position);

    map?.panTo(markerLatLng);
    map?.setZoom(15);
  };

  const geocodeHelper = (
    address: string
  ): Promise<google.maps.LatLngLiteral> => {
    return new Promise((resolve, reject) => {
      const geocoder = geocoderRef.current;
      if (!geocoder) {
        reject(new Error("Geocoder not initialized"));
        return;
      }

      geocoder.geocode({ address }, (results, status) => {
        if (status === "OK" && results?.[0]) {
          const loc = results[0].geometry.location;
          resolve({
            lat: loc.lat(),
            lng: loc.lng(),
          });
        } else {
          console.error("Failed to geocode:", status);
          reject(new Error(status));
        }
      });
    });
  };

  useEffect(() => {
    if (!isLoaded || !map) return;
    const fetchData = async () => {
      setCenter(await geocodeHelper(DEFAULT_ADDRESS));
      const { AdvancedMarkerElement } = (await google.maps.importLibrary(
        "marker"
      )) as google.maps.MarkerLibrary;

      for (const element of Object.values(bottleShopsOnMap)) {
        try {
          const pos = await geocodeHelper(
            `${element.address}, ${element.suburb}, ${element.state}, ${element.country}`
          );

          const marker = new AdvancedMarkerElement({
            map,
            position: pos,
            title: element.name,
          });

          markerLocations.push(marker);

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
  }, [map, searchBox, handlePlaceSelected]);

  const onLoad = React.useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
    mapInstance.setMapTypeId("roadmap");
  }, []);

  const onUnmount = React.useCallback(() => {
    setMap(null);
  }, []);

  return isLoaded ? (
    <Box>
      <>
        <Box sx={{ marginBottom: 5 }}>
          <LocationSearch
            isLoaded={isLoaded}
            onPlaceSelected={async (place) => {
              const location = place.location;
              if (!location) return;
              const latLng = {
                lat: location.lat(),
                lng: location.lng(),
              };

              handlePlaceSelected(latLng.lat, latLng.lng);
            }}
          />
        </Box>
        <GoogleMap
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
        </GoogleMap>
      </>
    </Box>
  ) : (
    <></>
  );
}

export default React.memo(MapComponent);
