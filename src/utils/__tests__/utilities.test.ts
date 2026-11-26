import { describe, it, expect } from 'vitest';
import { getZipLocationDetails, calculateZipDistance } from '../zipUtils';
import {
  searchAddressSuggestions,
  resolvePlaceSelection,
  buildGoogleMapsDirectionsUrl
} from '../googleMapsLoader';

describe('zipUtils', () => {
  it('resolves known US ZIP prefixes to city and state', () => {
    expect(getZipLocationDetails('90210')).toEqual({ city: 'Los Angeles', state: 'CA' });
    expect(getZipLocationDetails('10001')).toEqual({ city: 'New York City', state: 'NY' });
    expect(getZipLocationDetails('9')).toBeNull();
  });

  it('calculates short distance for matching ZIP and large distance across coasts', () => {
    expect(calculateZipDistance('90210', '90210')).toBe(1.2);
    const laToNy = calculateZipDistance('90210', '10001');
    expect(laToNy).toBeGreaterThan(2000);
    expect(laToNy).toBeLessThan(2600);
  });
});

describe('googleMapsLoader (fallback validator)', () => {
  it('returns empty list for queries shorter than 2 characters', async () => {
    expect(await searchAddressSuggestions('a', 'gym')).toEqual([]);
  });

  it('finds matching gyms and validates typed US street addresses', async () => {
    const gymMatches = await searchAddressSuggestions('Equinox', 'gym');
    expect(gymMatches.length).toBeGreaterThan(0);
    expect(gymMatches[0].mainText).toContain('Equinox');

    const streetMatches = await searchAddressSuggestions('742 Evergreen Terrace, Austin TX', 'home');
    expect(streetMatches.length).toBeGreaterThan(0);
    expect(streetMatches[0].fullAddress).toContain('742 Evergreen Terrace');
  });

  it('resolves a suggestion into a ValidatedLocation and builds a Google Maps URL', async () => {
    const [first] = await searchAddressSuggestions('Chelsea Piers', 'gym');
    const resolved = await resolvePlaceSelection(first, 'gym');
    expect(resolved.formattedAddress).toContain('Chelsea Piers');
    expect(resolved.locationType).toBe('gym');
    expect(resolved.validatedBy).toBe('fallback');

    const url = buildGoogleMapsDirectionsUrl(resolved.formattedAddress);
    expect(url).toContain('https://www.google.com/maps/search/?api=1&query=');
  });
});
