import React, { useState, useEffect, useRef } from 'react';
import { MapPin, CheckCircle2, AlertCircle, Loader2, ExternalLink, Home, Dumbbell } from 'lucide-react';
import { LocationType, ValidatedLocation } from '../types';
import {
  PlaceSuggestion,
  searchAddressSuggestions,
  resolvePlaceSelection,
  hasGoogleMapsApiKey,
  buildGoogleMapsDirectionsUrl
} from '../utils/googleMapsLoader';

interface LocationAutocompleteInputProps {
  value: ValidatedLocation | null;
  onChange: (location: ValidatedLocation | null) => void;
  locationType: LocationType;
  onLocationTypeSuggested?: (type: LocationType) => void;
  placeholder?: string;
  id?: string;
}

export const LocationAutocompleteInput: React.FC<LocationAutocompleteInputProps> = ({
  value,
  onChange,
  locationType,
  onLocationTypeSuggested,
  placeholder = 'Start typing an address or gym name...',
  id = 'input-location-autocomplete'
}) => {
  const [query, setQuery] = useState(value?.formattedAddress || '');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const liveMapsEnabled = hasGoogleMapsApiKey();

  useEffect(() => {
    if (value?.formattedAddress && value.formattedAddress !== query) {
      setQuery(value.formattedAddress);
    }
  }, [value?.formattedAddress]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    // Don't re-search if query already matches the currently validated selection
    if (value && query.trim() === value.formattedAddress) {
      setSuggestions([]);
      return;
    }

    if (query.trim().length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    let cancelled = false;
    setIsSearching(true);

    const timer = setTimeout(async () => {
      try {
        const results = await searchAddressSuggestions(query, locationType);
        if (!cancelled) {
          setSuggestions(results);
          setIsOpen(results.length > 0);
          setHighlightedIndex(results.length > 0 ? 0 : -1);
        }
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, locationType, value]);

  const handleSelectSuggestion = async (suggestion: PlaceSuggestion) => {
    setIsSearching(true);
    try {
      const resolved = await resolvePlaceSelection(suggestion, locationType);
      setQuery(resolved.formattedAddress);
      onChange(resolved);
      if (onLocationTypeSuggested && suggestion.suggestedType !== locationType) {
        onLocationTypeSuggested(suggestion.suggestedType);
      }
      setIsOpen(false);
      setSuggestions([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && highlightedIndex >= 0) {
      e.preventDefault();
      handleSelectSuggestion(suggestions[highlightedIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const isValidated = Boolean(value && query.trim() === value.formattedAddress);

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      <div className="relative">
        <MapPin
          className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${
            isValidated ? 'text-emerald-400' : 'text-slate-400'
          }`}
        />
        <input
          id={id}
          type="text"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (value) onChange(null);
          }}
          onFocus={() => {
            if (suggestions.length > 0) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`w-full bg-slate-950 border rounded-xl pl-9 pr-9 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 ${
            isValidated
              ? 'border-emerald-500/60 focus:ring-emerald-500'
              : 'border-slate-700 focus:ring-emerald-500'
          }`}
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {isSearching ? (
            <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
          ) : isValidated ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : null}
        </div>
      </div>

      {/* Dropdown Suggestions */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto">
          <div className="px-3 py-1.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
            <span>Select a validated location</span>
            <span className="text-emerald-400 font-semibold">
              {liveMapsEnabled ? 'Google Maps Places' : 'Google Maps Validator'}
            </span>
          </div>
          {suggestions.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectSuggestion(item)}
              className={`w-full text-left px-3 py-2.5 flex items-start gap-2.5 text-xs transition-colors border-b border-slate-800/60 last:border-b-0 ${
                idx === highlightedIndex
                  ? 'bg-emerald-500/15 text-white'
                  : 'text-slate-200 hover:bg-slate-800/80'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {item.suggestedType === 'gym' ? (
                  <Dumbbell className="w-3.5 h-3.5 text-teal-400" />
                ) : (
                  <Home className="w-3.5 h-3.5 text-emerald-400" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-white truncate">{item.mainText}</div>
                {item.secondaryText && (
                  <div className="text-[11px] text-slate-400 truncate">{item.secondaryText}</div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Validation Status Bar */}
      <div className="flex items-center justify-between gap-2 text-[11px]">
        {isValidated && value ? (
          <>
            <span className="text-emerald-400 flex items-center gap-1 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                {value.validatedBy === 'google-maps'
                  ? 'Verified via Google Maps'
                  : 'Address validated (Google Maps ready)'}
              </span>
            </span>
            <a
              href={buildGoogleMapsDirectionsUrl(value.formattedAddress)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-400 hover:text-teal-300 inline-flex items-center gap-1 font-medium shrink-0"
            >
              <span>Preview Map</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </>
        ) : query.trim().length > 0 ? (
          <span className="text-amber-400 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Pick a suggestion from the dropdown to validate with Google Maps</span>
          </span>
        ) : (
          <span className="text-slate-500">
            {liveMapsEnabled
              ? 'Live Google Maps Places autocomplete active'
              : 'Type a street address or gym (e.g. Equinox, 452 Linden, Chelsea Piers)'}
          </span>
        )}
      </div>
    </div>
  );
};
