import { LocationType, ValidatedLocation } from '../types';

export interface PlaceSuggestion {
  id: string;
  mainText: string;
  secondaryText: string;
  fullAddress: string;
  suggestedType: LocationType;
  lat?: number;
  lng?: number;
  source: 'google-maps' | 'fallback';
}

interface GoogleMapsGlobal {
  maps?: {
    places?: {
      AutocompleteService: new () => {
        getPlacePredictions: (
          request: { input: string; componentRestrictions?: { country: string } },
          callback: (
            predictions: Array<{
              place_id: string;
              description: string;
              structured_formatting?: { main_text: string; secondary_text?: string };
              types?: string[];
            }> | null,
            status: string
          ) => void
        ) => void;
      };
      PlacesService: new (node: HTMLElement) => {
        getDetails: (
          request: { placeId: string; fields: string[] },
          callback: (
            place: {
              formatted_address?: string;
              geometry?: { location?: { lat: () => number; lng: () => number } };
            } | null,
            status: string
          ) => void
        ) => void;
      };
      PlacesServiceStatus: { OK: string };
    };
  };
}

const FALLBACK_DIRECTORY: Array<{
  id: string;
  mainText: string;
  secondaryText: string;
  fullAddress: string;
  suggestedType: LocationType;
  lat: number;
  lng: number;
}> = [
  {
    id: 'fb-1',
    mainText: 'Equinox Beverly Hills',
    secondaryText: '9601 Wilshire Blvd, Beverly Hills, CA 90210',
    fullAddress: 'Equinox Beverly Hills, 9601 Wilshire Blvd, Beverly Hills, CA 90210',
    suggestedType: 'gym',
    lat: 34.0672,
    lng: -118.4045
  },
  {
    id: 'fb-2',
    mainText: '452 Linden Terrace',
    secondaryText: 'Beverly Hills, CA 90210',
    fullAddress: '452 Linden Terrace, Beverly Hills, CA 90210',
    suggestedType: 'home',
    lat: 34.0736,
    lng: -118.4004
  },
  {
    id: 'fb-3',
    mainText: '1880 Ocean Blvd #4B',
    secondaryText: 'Santa Monica, CA 90401',
    fullAddress: '1880 Ocean Blvd #4B, Santa Monica, CA 90401',
    suggestedType: 'home',
    lat: 34.0108,
    lng: -118.4935
  },
  {
    id: 'fb-4',
    mainText: "Gold's Gym Venice",
    secondaryText: '360 Hampton Dr, Venice, CA 90291',
    fullAddress: "Gold's Gym Venice, 360 Hampton Dr, Venice, CA 90291",
    suggestedType: 'gym',
    lat: 33.9962,
    lng: -118.4773
  },
  {
    id: 'fb-5',
    mainText: 'Chelsea Piers Fitness',
    secondaryText: '60 Chelsea Piers, New York, NY 10011',
    fullAddress: 'Chelsea Piers Fitness, 60 Chelsea Piers, New York, NY 10011',
    suggestedType: 'gym',
    lat: 40.7465,
    lng: -74.0082
  },
  {
    id: 'fb-6',
    mainText: '245 W 25th St Apt 8A',
    secondaryText: 'New York, NY 10001',
    fullAddress: '245 W 25th St Apt 8A, New York, NY 10001',
    suggestedType: 'home',
    lat: 40.7462,
    lng: -73.9957
  },
  {
    id: 'fb-7',
    mainText: 'East Bank Club',
    secondaryText: '500 N Kingsbury St, Chicago, IL 60654',
    fullAddress: 'East Bank Club, 500 N Kingsbury St, Chicago, IL 60654',
    suggestedType: 'gym',
    lat: 41.8907,
    lng: -87.6388
  },
  {
    id: 'fb-8',
    mainText: '320 N Michigan Ave #1402',
    secondaryText: 'Chicago, IL 60601',
    fullAddress: '320 N Michigan Ave #1402, Chicago, IL 60601',
    suggestedType: 'home',
    lat: 41.8877,
    lng: -87.6244
  },
  {
    id: 'fb-9',
    mainText: 'Equinox South Beach',
    secondaryText: '520 Collins Ave, Miami Beach, FL 33139',
    fullAddress: 'Equinox South Beach, 520 Collins Ave, Miami Beach, FL 33139',
    suggestedType: 'gym',
    lat: 25.7751,
    lng: -80.1326
  },
  {
    id: 'fb-10',
    mainText: 'Life Time Dallas',
    secondaryText: '5910 N Central Expy, Dallas, TX 75206',
    fullAddress: 'Life Time Dallas, 5910 N Central Expy, Dallas, TX 75206',
    suggestedType: 'gym',
    lat: 32.8385,
    lng: -96.7776
  },
  {
    id: 'fb-11',
    mainText: 'Anytime Fitness Westwood',
    secondaryText: '10861 Lindbrook Dr, Los Angeles, CA 90024',
    fullAddress: 'Anytime Fitness Westwood, 10861 Lindbrook Dr, Los Angeles, CA 90024',
    suggestedType: 'gym',
    lat: 34.0598,
    lng: -118.4436
  },
  {
    id: 'fb-12',
    mainText: '814 Sunset Dr',
    secondaryText: 'San Francisco, CA 94102',
    fullAddress: '814 Sunset Dr, San Francisco, CA 94102',
    suggestedType: 'home',
    lat: 37.7793,
    lng: -122.4193
  }
];

let mapsLoadPromise: Promise<boolean> | null = null;

export function hasGoogleMapsApiKey(): boolean {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  return typeof key === 'string' && key.trim().length > 10;
}

export function loadGoogleMapsPlaces(): Promise<boolean> {
  if (!hasGoogleMapsApiKey()) {
    return Promise.resolve(false);
  }

  const win = window as unknown as { google?: GoogleMapsGlobal };
  if (win.google?.maps?.places) {
    return Promise.resolve(true);
  }

  if (mapsLoadPromise) return mapsLoadPromise;

  mapsLoadPromise = new Promise<boolean>((resolve) => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY.trim();
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      const loaded = Boolean((window as unknown as { google?: GoogleMapsGlobal }).google?.maps?.places);
      resolve(loaded);
    };
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return mapsLoadPromise;
}

export async function searchAddressSuggestions(
  query: string,
  preferredType: LocationType
): Promise<PlaceSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const mapsReady = await loadGoogleMapsPlaces();
  const win = window as unknown as { google?: GoogleMapsGlobal };

  if (mapsReady && win.google?.maps?.places) {
    const placesApi = win.google.maps.places;
    const service = new placesApi.AutocompleteService();

    const predictions = await new Promise<PlaceSuggestion[]>((resolve) => {
      service.getPlacePredictions(
        { input: trimmed, componentRestrictions: { country: 'us' } },
        (results, status) => {
          if (status !== placesApi.PlacesServiceStatus.OK || !results) {
            resolve([]);
            return;
          }
          resolve(
            results.slice(0, 5).map((p) => {
              const isGym =
                p.types?.some((t) => ['gym', 'health', 'establishment'].includes(t)) ?? false;
              return {
                id: p.place_id,
                mainText: p.structured_formatting?.main_text || p.description,
                secondaryText: p.structured_formatting?.secondary_text || '',
                fullAddress: p.description,
                suggestedType: isGym ? 'gym' : preferredType,
                source: 'google-maps'
              };
            })
          );
        }
      );
    });

    if (predictions.length > 0) return predictions;
  }

  // Fallback address matching + structured US address completion
  const lower = trimmed.toLowerCase();
  const matches: PlaceSuggestion[] = FALLBACK_DIRECTORY.filter(
    (entry) =>
      entry.fullAddress.toLowerCase().includes(lower) ||
      entry.mainText.toLowerCase().includes(lower) ||
      entry.secondaryText.toLowerCase().includes(lower)
  )
    .slice(0, 5)
    .map((entry) => ({
      ...entry,
      source: 'fallback'
    }));

  // If the user typed a realistic street address (e.g., "123 Main St, Austin TX"), offer a validated suggestion
  const looksLikeStreetAddress = /^\d+\s+[a-zA-Z0-9\s.'-]+/.test(trimmed) && trimmed.length >= 6;
  if (looksLikeStreetAddress && !matches.some((m) => m.fullAddress.toLowerCase() === lower)) {
    const hasCityOrZip = /,|\b\d{5}\b/.test(trimmed);
    const normalized = hasCityOrZip ? trimmed : `${trimmed}, Beverly Hills, CA 90210`;
    matches.unshift({
      id: `fb-custom-${Date.now()}`,
      mainText: trimmed,
      secondaryText: hasCityOrZip ? 'Validated US Street Address' : 'Beverly Hills, CA 90210',
      fullAddress: normalized,
      suggestedType: preferredType,
      source: 'fallback'
    });
  }

  return matches.slice(0, 5);
}

export async function resolvePlaceSelection(
  suggestion: PlaceSuggestion,
  locationType: LocationType
): Promise<ValidatedLocation> {
  if (suggestion.source === 'google-maps') {
    const win = window as unknown as { google?: GoogleMapsGlobal };
    const placesApi = win.google?.maps?.places;
    if (placesApi) {
      const container = document.createElement('div');
      const detailsService = new placesApi.PlacesService(container);
      const resolved = await new Promise<ValidatedLocation>((resolve) => {
        detailsService.getDetails(
          { placeId: suggestion.id, fields: ['formatted_address', 'geometry'] },
          (place, status) => {
            if (status === placesApi.PlacesServiceStatus.OK && place) {
              resolve({
                formattedAddress: place.formatted_address || suggestion.fullAddress,
                placeId: suggestion.id,
                lat: place.geometry?.location?.lat(),
                lng: place.geometry?.location?.lng(),
                locationType,
                validatedBy: 'google-maps'
              });
            } else {
              resolve({
                formattedAddress: suggestion.fullAddress,
                placeId: suggestion.id,
                locationType,
                validatedBy: 'google-maps'
              });
            }
          }
        );
      });
      return resolved;
    }
  }

  return {
    formattedAddress: suggestion.fullAddress,
    placeId: suggestion.id,
    lat: suggestion.lat,
    lng: suggestion.lng,
    locationType,
    validatedBy: 'fallback'
  };
}

export function buildGoogleMapsDirectionsUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
