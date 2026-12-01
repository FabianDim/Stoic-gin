import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import MapComponent from '@/components/MapComponent';
import LocationSearch from '@/components/LocationSearch';

const mockMap = { panTo: jest.fn(), setZoom: jest.fn(), setMapTypeId: jest.fn() };
let mockMarkers;
let mockAutocomplete;
let mockGeocode;

jest.mock('@react-google-maps/api', () => {
  const React = require('react');
  return {
    GoogleMap: ({ children, onLoad, onUnmount }) => {
      React.useEffect(() => { onLoad(mockMap); return onUnmount; }, [onLoad, onUnmount]);
      return <div data-testid="map">{children}</div>;
    },
    InfoWindow: ({ children, onCloseClick }) => <aside>{children}<button onClick={onCloseClick}>Close stockist</button></aside>,
  };
});

jest.mock('@/constants/StoicLocations', () => ({
  bottleShopsOnMap: {
    1: { name: 'Far Shop', address: 'Far address', suburb: 'Far suburb', state: 'NSW', country: 'Australia' },
    2: { name: 'Near Shop', address: 'Near address', suburb: 'Near suburb', state: 'NSW', country: 'Australia' },
  },
}));

beforeEach(() => {
  mockMarkers = [];
  mockAutocomplete = [];
  mockGeocode = jest.fn(({ address }, callback) => {
    const lat = address.startsWith('Near') ? 9 : 1;
    callback([{ geometry: { location: { lat: () => lat, lng: () => 151 } } }], 'OK');
  });
  globalThis.google = {
    maps: {
      Geocoder: jest.fn().mockImplementation(() => ({ geocode: mockGeocode })),
      places: {
        PlaceAutocompleteElement: jest.fn().mockImplementation(() => {
          const element = document.createElement('div');
          element.dataset.testid = 'place-search';
          mockAutocomplete.push(element);
          return element;
        }),
      },
      importLibrary: jest.fn().mockResolvedValue({
        AdvancedMarkerElement: jest.fn().mockImplementation(options => {
          const marker = Object.assign(document.createElement('div'), options);
          mockMarkers.push(marker);
          return marker;
        }),
      }),
      geometry: { spherical: { computeDistanceBetween: jest.fn((a, b) => Math.abs(a.lat - b.lat)) } },
    },
  };
});

afterEach(() => { delete globalThis.google; });

async function selectPlace(element, location = { lat: () => 8, lng: () => 151 }) {
  const place = { location, fetchFields: jest.fn().mockResolvedValue(undefined) };
  const event = new Event('gmp-select');
  event.placePrediction = { toPlace: () => place };
  await act(async () => { element.dispatchEvent(event); });
  return place;
}

test('waits for the Google SDK before creating a map or search widget', () => {
  render(<MapComponent isLoaded={false} />);
  expect(screen.queryByTestId('map')).not.toBeInTheDocument();
  expect(globalThis.google.maps.Geocoder).not.toHaveBeenCalled();
  expect(globalThis.google.maps.places.PlaceAutocompleteElement).not.toHaveBeenCalled();
});

test('fetches selected place fields and removes the widget listener on unmount', async () => {
  const selected = jest.fn();
  const { unmount } = render(<LocationSearch isLoaded onPlaceSelected={selected} />);
  const element = screen.getByTestId('place-search');
  const place = await selectPlace(element);
  expect(place.fetchFields).toHaveBeenCalledWith({ fields: ['displayName', 'formattedAddress', 'location'] });
  expect(selected).toHaveBeenCalledWith(place);
  unmount();
  await selectPlace(element);
  expect(selected).toHaveBeenCalledTimes(1);
  expect(element.isConnected).toBe(false);
});

test('ignores selection events without a prediction', () => {
  const selected = jest.fn();
  render(<LocationSearch isLoaded onPlaceSelected={selected} />);
  fireEvent(screen.getByTestId('place-search'), new Event('gmp-select'));
  expect(selected).not.toHaveBeenCalled();
});

test('geocodes stockists and pans to the closest one after a place search', async () => {
  render(<MapComponent isLoaded />);
  await waitFor(() => expect(mockMarkers).toHaveLength(2));
  expect(mockGeocode).toHaveBeenCalledWith(expect.objectContaining({ address: 'Near address, Near suburb, NSW, Australia' }), expect.any(Function));
  await selectPlace(screen.getByTestId('place-search'));
  expect(mockMap.panTo).toHaveBeenCalledWith({ lat: 9, lng: 151 });
  expect(mockMap.setZoom).toHaveBeenCalledWith(15);
});

test('opens and closes stockist details when a marker is selected', async () => {
  render(<MapComponent isLoaded />);
  await waitFor(() => expect(mockMarkers).toHaveLength(2));
  expect(mockMarkers[1].gmpClickable).toBe(true);
  act(() => mockMarkers[1].dispatchEvent(new Event('gmp-click')));
  expect(screen.getByText('Near Shop')).toBeInTheDocument();
  expect(screen.getByText('Near address, Near suburb')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Close stockist' }));
  expect(screen.queryByText('Near Shop')).not.toBeInTheDocument();
});

test('ignores a selected place without coordinates', async () => {
  render(<MapComponent isLoaded />);
  await waitFor(() => expect(mockMarkers).toHaveLength(2));
  await selectPlace(screen.getByTestId('place-search'), null);
  expect(mockMap.panTo).not.toHaveBeenCalled();
});

test('continues loading other stockists when one address cannot be geocoded', async () => {
  const report = jest.spyOn(console, 'error').mockImplementation(() => {});
  const originalGeocode = mockGeocode.getMockImplementation();
  mockGeocode.mockImplementation((request, callback) => {
    if (request.address.startsWith('Far address')) callback([], 'ZERO_RESULTS');
    else originalGeocode(request, callback);
  });
  render(<MapComponent isLoaded />);
  await waitFor(() => expect(mockMarkers).toHaveLength(1));
  expect(mockMarkers[0].title).toBe('Near Shop');
  expect(report).toHaveBeenCalledWith('Failed to geocode:', 'Far Shop', expect.any(Error));
});
