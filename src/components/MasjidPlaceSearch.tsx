import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  autocompletePlaces,
  getPlaceDetails,
  type PlaceDetails,
  type PlacePrediction,
} from '../services/places-service';

interface MasjidPlaceSearchProps {
  id?: string;
  label?: string;
  placeholder?: string;
  hint?: string;
  onSelect: (details: PlaceDetails) => void;
}

function createSessionToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function MasjidPlaceSearch({
  id,
  label,
  placeholder,
  hint,
  onSelect,
}: MasjidPlaceSearchProps) {
  const { t } = useTranslation();
  const generatedId = useId();
  const inputId = id ?? `masjid-place-search-${generatedId}`;
  const listboxId = `${inputId}-listbox`;

  const [query, setQuery] = useState('');
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [searching, setSearching] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const sessionTokenRef = useRef<string>(createSessionToken());
  const abortRef = useRef<AbortController | null>(null);
  const skipNextSearchRef = useRef(false);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (skipNextSearchRef.current) {
      skipNextSearchRef.current = false;
      return;
    }

    abortRef.current?.abort();
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setPredictions([]);
      setOpen(false);
      setActiveIndex(-1);
      setSearching(false);
      setErrorMessage(null);
      return;
    }

    const timer = window.setTimeout(() => {
      const controller = new AbortController();
      abortRef.current = controller;
      setSearching(true);
      setErrorMessage(null);

      autocompletePlaces(trimmed, sessionTokenRef.current, controller.signal)
        .then((results) => {
          if (controller.signal.aborted) return;
          setPredictions(results);
          setOpen(true);
          setActiveIndex(results.length > 0 ? 0 : -1);
          if (results.length === 0) {
            setStatusMessage(t('placeSearch.noResults'));
          } else {
            setStatusMessage(null);
          }
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) return;
          setPredictions([]);
          setOpen(false);
          setErrorMessage(err instanceof Error ? err.message : t('placeSearch.lookupFailed'));
        })
        .finally(() => {
          if (!controller.signal.aborted) setSearching(false);
        });
    }, 350);

    return () => {
      window.clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [query, t]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function selectPrediction(prediction: PlacePrediction) {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setOpen(false);
    setActiveIndex(-1);
    setLoadingDetails(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const details = await getPlaceDetails(prediction, sessionTokenRef.current, controller.signal);
      if (controller.signal.aborted) return;
      skipNextSearchRef.current = true;
      setQuery(details.name);
      sessionTokenRef.current = createSessionToken();
      onSelect(details);
      setStatusMessage(
        details.source === 'google'
          ? t('placeSearch.filledFromGoogle', { name: details.name })
          : t('placeSearch.filledFromMap', { name: details.name }),
      );
    } catch (err) {
      if (controller.signal.aborted) return;
      setErrorMessage(err instanceof Error ? err.message : t('placeSearch.lookupFailed'));
    } finally {
      if (!controller.signal.aborted) setLoadingDetails(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open || predictions.length === 0) {
      if (event.key === 'Escape') setOpen(false);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % predictions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? predictions.length - 1 : prev - 1));
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      const target = predictions[activeIndex];
      if (target) {
        event.preventDefault();
        void selectPrediction(target);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  const activeOptionId =
    open && activeIndex >= 0 && predictions[activeIndex]
      ? `${listboxId}-option-${activeIndex}`
      : undefined;

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
        {label ?? t('placeSearch.label')}
      </label>
      <div className="relative mt-1.5">
        <input
          id={inputId}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          value={query}
          onChange={(e) => {
            setStatusMessage(null);
            setQuery(e.target.value);
          }}
          onFocus={() => {
            if (predictions.length > 0) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder ?? t('placeSearch.placeholder')}
          className="block min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
        />

        {open && predictions.length > 0 && (
          <ul
            id={listboxId}
            role="listbox"
            aria-label={t('placeSearch.listboxAria')}
            className="absolute z-30 mt-1.5 max-h-64 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white p-1 shadow-lg"
          >
            {predictions.map((prediction, index) => {
              const isActive = index === activeIndex;
              return (
                <li
                  key={prediction.placeId}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={isActive}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    void selectPrediction(prediction);
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={[
                    'flex min-h-[44px] cursor-pointer flex-col justify-center rounded-lg px-3 py-2 text-start transition-colors',
                    isActive ? 'bg-brand-50 text-brand-900' : 'text-gray-800 hover:bg-gray-50',
                  ].join(' ')}
                >
                  <span className="truncate text-sm font-medium">{prediction.name}</span>
                  {prediction.secondaryText && (
                    <span className="truncate text-xs text-gray-500">
                      {prediction.secondaryText}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {hint !== '' && (
        <p className="mt-1.5 text-xs text-gray-500">{hint ?? t('placeSearch.hint')}</p>
      )}
      {(searching || loadingDetails) && (
        <p className="mt-1.5 text-xs text-gray-500" role="status">
          {loadingDetails ? t('placeSearch.loadingDetails') : t('placeSearch.searching')}
        </p>
      )}
      {statusMessage && !searching && !loadingDetails && (
        <p className="mt-1.5 text-xs text-emerald-700" role="status">
          {statusMessage}
        </p>
      )}
      {errorMessage && !searching && !loadingDetails && (
        <p className="mt-1.5 text-xs text-amber-700" role="status">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
