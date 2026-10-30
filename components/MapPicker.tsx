// components/MapPicker.tsx
"use client";

import { useRef, useState } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Crosshair, MapPin, Search } from "lucide-react";
import { brandPinIcon } from "@/components/map/pinIcon";
import { toPersianDigits } from "@/lib/format";

/* ---------- Types ---------- */

export interface MapPosition {
  lat: number;
  lng: number;
}

type SearchResult = {
  display_name: string;
  lat: string;
  lon: string;
};

/* ---------- کلیک روی نقشه ---------- */

function ClickHandler({ onMapClick }: { onMapClick: (pos: MapPosition) => void }) {
  useMapEvents({
    click(event) {
      onMapClick({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
}

/* ---------- MapPicker ---------- */

export default function MapPicker({
  position,
  onPositionChange,
  onAddressFound,
}: {
  position: MapPosition | null;
  onPositionChange: (pos: MapPosition | null) => void;
  onAddressFound?: (address: string) => void;
}) {
  const mapRef = useRef<L.Map | null>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isReversing, setIsReversing] = useState(false);
  const [mapAddress, setMapAddress] = useState("");

  /* ----- تشخیص آدرس از مختصات (Reverse Geocoding) ----- */
  const reverseGeocode = async (lat: number, lng: number) => {
    setIsReversing(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&accept-language=fa&lat=${lat}&lon=${lng}`
      );
      const data = await res.json();
      const address = (data.display_name as string) ?? "";
      setMapAddress(address);
      onAddressFound?.(address);
    } catch {
      setMapAddress("");
    } finally {
      setIsReversing(false);
    }
  };

  const handlePositionSet = (pos: MapPosition) => {
    onPositionChange(pos);
    reverseGeocode(pos.lat, pos.lng);
  };

  /* ----- جستجوی آدرس (Nominatim / OSM) ----- */
  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    if (!q || isSearching) return;
    setIsSearching(true);
    setResults([]);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=ir&accept-language=fa&q=${encodeURIComponent(q)}`
      );
      const data = (await res.json()) as SearchResult[];
      setResults(data);
      setShowResults(true);
    } catch {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const selectResult = (result: SearchResult) => {
    const pos = { lat: parseFloat(result.lat), lng: parseFloat(result.lon) };
    mapRef.current?.flyTo([pos.lat, pos.lng], 16);
    handlePositionSet(pos);
    setShowResults(false);
    setQuery(result.display_name.split(",")[0]);
  };

  /* ----- موقعیت فعلی کاربر ----- */
  const handleLocateMe = () => {
    if (isLocating || !navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (geo) => {
        const pos = { lat: geo.coords.latitude, lng: geo.coords.longitude };
        mapRef.current?.flyTo([pos.lat, pos.lng], 15);
        handlePositionSet(pos);
        setIsLocating(false);
      },
      () => setIsLocating(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="relative overflow-hidden rounded-[10px] border border-[#DFE3EB] bg-white">
      {/* نوار جستجو روی نقشه */}
      <form
        onSubmit={handleSearch}
        dir="rtl"
        className="absolute left-14 right-3 top-3 z-[1100] flex items-center gap-2"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687385]" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => results.length > 0 && setShowResults(true)}
            placeholder="جستجوی آدرس، محله یا شهر..."
            aria-label="جستجوی آدرس روی نقشه"
            className="h-[40px] w-full rounded-[8px] border border-[#DFE3EB] bg-white pl-3 pr-9 text-[12px] text-[#1D2433] shadow-sm placeholder-[#98A2B3] focus:border-[#D92D43] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={isLocating}
          title="استفاده از موقعیت فعلی من"
          aria-label="استفاده از موقعیت فعلی من"
          className="flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-[#DFE3EB] bg-white text-[#687385] shadow-sm transition-colors hover:border-[#D92D43] hover:text-[#D92D43] disabled:opacity-60"
        >
          {isLocating ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#DFE3EB] border-t-[#D92D43]" />
          ) : (
            <Crosshair className="h-4 w-4" />
          )}
        </button>
      </form>

      {/* نتایج جستجو */}
      {results.length > 0 && showResults && (
        <div
          dir="rtl"
          className="thin-scrollbar absolute left-14 right-3 top-[54px] z-[1100] max-h-[180px] overflow-y-auto rounded-[8px] border border-[#DFE3EB] bg-white shadow-lg"
        >
          {results.map((result) => (
            <button
              key={`${result.lat}-${result.lon}`}
              type="button"
              onClick={() => selectResult(result)}
              className="w-full cursor-pointer border-b border-[#F1F3F7] px-3.5 py-2.5 text-right transition-colors last:border-b-0 hover:bg-[#FFF0F2]"
            >
              <p className="line-clamp-1 text-[12px] font-bold leading-5 text-[#1D2433]">
                {result.display_name.split(",")[0]}
              </p>
              <p className="line-clamp-1 text-[11px] leading-5 text-[#687385]">
                {result.display_name}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* نقشه (LTR برای سازگاری داخلی لیفلت) */}
      <div dir="ltr">
        <MapContainer
          center={[35.6892, 51.389]}
          zoom={12}
          scrollWheelZoom
          className="h-[300px] w-full sm:h-[340px]"
          ref={(map) => {
            mapRef.current = map;
          }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onMapClick={handlePositionSet} />
          {position && (
            <Marker
              position={[position.lat, position.lng]}
              icon={brandPinIcon}
              draggable
              eventHandlers={{
                dragend(event) {
                  const latlng = event.target.getLatLng();
                  handlePositionSet({ lat: latlng.lat, lng: latlng.lng });
                },
              }}
            />
          )}
        </MapContainer>
      </div>

      {/* نوار وضعیت: آدرس تشخیص‌داده‌شده + مختصات */}
      <div
        dir="rtl"
        className="flex items-center justify-between gap-3 border-t border-[#DFE3EB] bg-white px-4 py-3"
      >
        {position ? (
          <>
            <div className="flex min-w-0 items-center gap-2 text-[11px] text-[#687385]">
              <MapPin className="h-4 w-4 shrink-0 text-[#D92D43]" />
              {isReversing ? (
                <span>در حال تشخیص آدرس...</span>
              ) : (
                <span className="truncate">
                  {mapAddress || "آدرس تشخیص داده نشد؛ مختصات ثبت شد."}
                </span>
              )}
            </div>
            <span dir="ltr" className="shrink-0 text-[11px] font-bold text-[#1D2433]">
              {toPersianDigits(position.lat.toFixed(4))}،{" "}
              {toPersianDigits(position.lng.toFixed(4))}
            </span>
          </>
        ) : (
          <p className="text-[11px] text-[#98A2B3]">
            روی نقشه کلیک کنید، پین را جابه‌جا کنید یا آدرس را جستجو کنید.
          </p>
        )}
      </div>
    </div>
  );
}
