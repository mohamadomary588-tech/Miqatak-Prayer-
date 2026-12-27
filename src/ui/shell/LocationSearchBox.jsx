import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Globe,
  Loader2,
  MapPin,
  Pin,
  PinOff,
  Search,
  WifiOff,
  X,
} from "lucide-react";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import {
  selectGlobalCity,
  selectSavedCitiesList,
  setActiveCity,
  togglePinCity,
  togglePinGlobalCity,
} from "@brain/store/slices/locationsSlice.js";
import { useOfflineStatus } from "@tools/offline/useOfflineStatus.js";
import {
  deduplicateGlobalCities,
  searchGlobalCities,
} from "@tools/services/geocodingService.js";

function normalizeSearchText(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

function formatLocationSubtitle(city, locale) {
  const parts = [];
  if (city.admin1?.[locale]) {
    parts.push(city.admin1[locale]);
  }
  if (city.country?.[locale]) {
    parts.push(city.country[locale]);
  }
  return parts.join(" · ");
}

function LocationOptionRow({
  city,
  optionId,
  locale,
  isActive,
  isPinned,
  isHighlighted,
  canUnpin,
  t,
  onHover,
  onSelect,
  onTogglePin,
  registerRef,
}) {
  const cityName = city.name[locale];
  const subtitle = formatLocationSubtitle(city, locale);
  const isGlobal = city.source === "global";

  return (
    <li
      role="presentation"
      onMouseEnter={onHover}
      className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 transition-colors ${
        isHighlighted ? "bg-accent-emerald/12" : ""
      }`}
    >
      <button
        ref={registerRef}
        id={optionId}
        type="button"
        role="option"
        tabIndex={-1}
        aria-selected={isActive}
        onClick={() => onSelect(city)}
        className="flex min-w-0 flex-1 items-center gap-2.5 py-0.5 text-start focus-visible:outline-none"
      >
        {isGlobal ? (
          <Globe
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 ${
              isActive ? "text-accent-emerald" : "text-accent-gold"
            }`}
          />
        ) : (
          <MapPin
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 ${
              isActive ? "text-accent-emerald" : "text-ink-muted"
            }`}
          />
        )}
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ink-primary">
            {cityName}
          </span>
          <span className="block truncate text-xs text-ink-muted">
            {subtitle}
          </span>
        </span>
      </button>

      <button
        type="button"
        disabled={isPinned && !canUnpin}
        aria-label={`${isPinned ? t("search.unpinAction") : t("search.pinAction")} ${cityName}`}
        onClick={() => onTogglePin(city)}
        className="touch-manipulation inline-flex shrink-0 items-center gap-1 rounded-lg border border-border-subtle px-2 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-accent-emerald/50 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isPinned ? (
          <>
            <PinOff className="h-3 w-3" aria-hidden="true" />
            <span>{t("search.unpinAction")}</span>
          </>
        ) : (
          <>
            <Pin className="h-3 w-3" aria-hidden="true" />
            <span>{t("search.pinAction")}</span>
          </>
        )}
      </button>
    </li>
  );
}

export function LocationSearchBox() {
  const dispatch = useDispatch();
  const { t, locale } = useTranslation();
  const { isOnline } = useOfflineStatus();

  const activeCityId = useSelector((state) => state.locations.activeCityId);
  const pinnedCityIds = useSelector((state) => state.locations.pinnedCityIds);
  const savedCities = useSelector(selectSavedCitiesList);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [remoteState, setRemoteState] = useState({
    requestKey: "",
    items: [],
    status: "idle",
  });

  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const optionRefs = useRef(new Map());
  const listboxId = useId();

  const trimmedQuery = query.trim();
  const requestKey = `${locale}:${trimmedQuery.toLowerCase()}`;
  const shouldFetchGlobal = open && isOnline && trimmedQuery.length >= 2;

  const localMatches = useMemo(() => {
    const normalized = normalizeSearchText(trimmedQuery);
    if (!normalized) return savedCities;

    return savedCities.filter((city) => {
      return (
        normalizeSearchText(city.name.en).includes(normalized) ||
        normalizeSearchText(city.name.ar).includes(normalized) ||
        normalizeSearchText(city.country.en).includes(normalized) ||
        normalizeSearchText(city.country.ar).includes(normalized) ||
        (city.admin1?.en &&
          normalizeSearchText(city.admin1.en).includes(normalized)) ||
        (city.admin1?.ar &&
          normalizeSearchText(city.admin1.ar).includes(normalized))
      );
    });
  }, [trimmedQuery, savedCities]);

  useEffect(() => {
    if (!shouldFetchGlobal) return undefined;

    const controller = new AbortController();
    const debounceId = setTimeout(async () => {
      try {
        const results = await searchGlobalCities(trimmedQuery, {
          locale,
          count: 8,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setRemoteState({
            requestKey,
            items: results,
            status: "success",
          });
        }
      } catch (error) {
        if (error?.name === "AbortError" || controller.signal.aborted) return;
        setRemoteState({
          requestKey,
          items: [],
          status: "error",
        });
      }
    }, 280);

    return () => {
      clearTimeout(debounceId);
      controller.abort();
    };
  }, [shouldFetchGlobal, trimmedQuery, locale, requestKey]);

  const isSearchingGlobal =
    shouldFetchGlobal && remoteState.requestKey !== requestKey;
  const globalError =
    shouldFetchGlobal &&
    remoteState.requestKey === requestKey &&
    remoteState.status === "error";

  const globalMatches = useMemo(() => {
    if (!shouldFetchGlobal || remoteState.requestKey !== requestKey) return [];
    return deduplicateGlobalCities(remoteState.items, savedCities);
  }, [shouldFetchGlobal, remoteState, requestKey, savedCities]);

  const allMatches = useMemo(
    () => [...localMatches, ...globalMatches],
    [localMatches, globalMatches],
  );

  const safeHighlight =
    allMatches.length > 0
      ? Math.min(highlightedIndex, allMatches.length - 1)
      : -1;

  const activeDescendantId =
    open && safeHighlight >= 0
      ? `${listboxId}-opt-${allMatches[safeHighlight].id}`
      : undefined;

  useEffect(() => {
    if (!open) return undefined;

    const handleOutsidePointer = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", handleOutsidePointer);
  }, [open]);

  const handleWrapperBlur = (event) => {
    if (
      wrapperRef.current &&
      !wrapperRef.current.contains(event.relatedTarget)
    ) {
      setOpen(false);
    }
  };

  const handleSelectCity = (city) => {
    if (city.source === "global") {
      dispatch(selectGlobalCity(city));
    } else {
      dispatch(setActiveCity(city.id));
    }
    setQuery("");
    setHighlightedIndex(0);
    setOpen(false);
    inputRef.current?.blur();
  };

  const handleTogglePin = (city) => {
    if (city.source === "global") {
      dispatch(togglePinGlobalCity(city));
    } else {
      dispatch(togglePinCity(city.id));
    }
  };

  const scrollOptionIntoView = (cityId) => {
    optionRefs.current.get(cityId)?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      if (open) {
        setOpen(false);
      } else if (query) {
        setQuery("");
        setHighlightedIndex(0);
      }
      return;
    }

    if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      setOpen(true);
      return;
    }

    if (allMatches.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const nextIndex = (safeHighlight + 1) % allMatches.length;
      setHighlightedIndex(nextIndex);
      scrollOptionIntoView(allMatches[nextIndex].id);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prevIndex =
        (safeHighlight - 1 + allMatches.length) % allMatches.length;
      setHighlightedIndex(prevIndex);
      scrollOptionIntoView(allMatches[prevIndex].id);
    } else if (event.key === "Enter" && safeHighlight >= 0) {
      event.preventDefault();
      handleSelectCity(allMatches[safeHighlight]);
    }
  };

  const inputPlaceholder = isOnline
    ? t("search.placeholder")
    : t("search.offlinePlaceholder");

  return (
    <div
      ref={wrapperRef}
      onBlur={handleWrapperBlur}
      className="relative w-full max-w-md"
    >
      <div className="relative flex items-center">
        {isOnline ? (
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute inset-s-3.5 h-4 w-4 text-white/60"
          />
        ) : (
          <WifiOff
            aria-hidden="true"
            className="pointer-events-none absolute inset-s-3.5 h-4 w-4 text-[#E5B869]"
          />
        )}

        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={inputPlaceholder}
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeDescendantId}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setHighlightedIndex(0);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={inputPlaceholder}
          className="h-10 w-full rounded-full border border-white/15 bg-white/10 ps-10 pe-10 text-sm text-white placeholder:text-white/60 transition-colors focus:border-[#2DD4BF]/70 focus:bg-white/15 focus:outline-none"
        />

        {isSearchingGlobal ? (
          <Loader2
            aria-label={t("search.searching")}
            className="pointer-events-none absolute inset-e-3 h-4 w-4 animate-spin text-[#2DD4BF]"
          />
        ) : (
          query && (
            <button
              type="button"
              aria-label={t("a11y.clearSearch")}
              onClick={() => {
                setQuery("");
                setHighlightedIndex(0);
                inputRef.current?.focus();
              }}
              className="absolute inset-e-2.5 flex h-6 w-6 items-center justify-center rounded-full text-white/70 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )
        )}
      </div>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={inputPlaceholder}
          className="absolute inset-x-0 top-full z-50 mt-2 max-h-80 overflow-y-auto overscroll-contain rounded-2xl border border-border-subtle bg-surface p-1.5 shadow-2xl"
        >
          {!isOnline && (
            <li
              role="presentation"
              className="mb-1 flex items-center gap-2 rounded-xl border border-accent-gold/35 bg-accent-gold/10 px-2.5 py-2 text-xs font-medium text-accent-gold"
            >
              <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t("search.offlineModeBanner")}</span>
            </li>
          )}

          {localMatches.length > 0 && (
            <li
              role="presentation"
              className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              {t("search.localSection")}
            </li>
          )}

          {localMatches.map((city, idx) => (
            <LocationOptionRow
              key={city.id}
              city={city}
              optionId={`${listboxId}-opt-${city.id}`}
              locale={locale}
              isActive={activeCityId === city.id}
              isPinned={pinnedCityIds.includes(city.id)}
              isHighlighted={idx === safeHighlight}
              canUnpin={pinnedCityIds.length > 1}
              t={t}
              onHover={() => setHighlightedIndex(idx)}
              onSelect={handleSelectCity}
              onTogglePin={handleTogglePin}
              registerRef={(node) => {
                if (node) {
                  optionRefs.current.set(city.id, node);
                } else {
                  optionRefs.current.delete(city.id);
                }
              }}
            />
          ))}

          {shouldFetchGlobal && (
            <li
              role="presentation"
              className="mt-1 border-t border-border-subtle px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              {t("search.globalSection")}
            </li>
          )}

          {isSearchingGlobal && (
            <li
              role="presentation"
              className="flex items-center justify-center gap-2 px-3 py-3 text-xs text-ink-muted"
            >
              <Loader2
                className="h-3.5 w-3.5 animate-spin text-accent-emerald"
                aria-hidden="true"
              />
              <span>{t("search.searching")}</span>
            </li>
          )}

          {globalError && (
            <li
              role="presentation"
              className="px-3 py-2 text-center text-xs text-amber-600 dark:text-amber-400"
            >
              {t("search.offlineFallback")}
            </li>
          )}

          {globalMatches.map((city, gIdx) => {
            const flatIdx = localMatches.length + gIdx;
            return (
              <LocationOptionRow
                key={city.id}
                city={city}
                optionId={`${listboxId}-opt-${city.id}`}
                locale={locale}
                isActive={activeCityId === city.id}
                isPinned={pinnedCityIds.includes(city.id)}
                isHighlighted={flatIdx === safeHighlight}
                canUnpin={pinnedCityIds.length > 1}
                t={t}
                onHover={() => setHighlightedIndex(flatIdx)}
                onSelect={handleSelectCity}
                onTogglePin={handleTogglePin}
                registerRef={(node) => {
                  if (node) {
                    optionRefs.current.set(city.id, node);
                  } else {
                    optionRefs.current.delete(city.id);
                  }
                }}
              />
            );
          })}

          {!isSearchingGlobal && allMatches.length === 0 && (
            <li
              role="presentation"
              className="px-3 py-4 text-center text-sm text-ink-muted"
            >
              {isOnline ? t("search.noResults") : t("search.offlineNoResults")}
            </li>
          )}

          {isOnline && trimmedQuery.length < 2 && (
            <li
              role="presentation"
              className="mt-1 border-t border-border-subtle px-3 py-2 text-center text-[11px] text-ink-muted"
            >
              {t("search.typeMoreHint")}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
