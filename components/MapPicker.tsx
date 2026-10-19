// components/MapPicker.tsx
"use client";

import { useRef, useState } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Crosshair, MapPin, Search } from "lucide-react";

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

/* ---------- Helpers ---------- */

const toPersianDigits = (str: string | number): string =>
  String(str).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

// پین قرمز برند — بدون وابستگی به آیکون‌های پیش‌فرض لیفلت
const pinIcon = L.divIcon({
  className: "",
  html: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12z" fill="#D92D43" stroke="#ffffff" stroke-width="1.6"/>
    <circle cx="12" cy="10" r="2.6" fill="#ffffff"/>
  </svg>`,
  iconSize: [34, 34],
  iconAnchor: [17, 32],
});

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
    <div className="relative rounded-[10px] border border-[#DFE3EB] overflow-hidden bg-white">

      {/* ---- نوار جستجو روی نقشه ---- */}
      <form
        onSubmit={handleSearch}
        dir="rtl"
        className="absolute top-3 right-3 left-14 z-[1100] flex items-center gap-2"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#687385] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setShowResults(true)}
            placeholder="جستجوی آدرس، محله یا شهر..."
            className="w-full h-[40px] pr-9 pl-3 rounded-[8px] border border-[#DFE3EB] bg-white text-[12px] text-[#1D2433] placeholder-[#98A2B3] focus:outline-none focus:border-[#D92D43] shadow-sm"
          />
        </div>
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={isLocating}
          title="استفاده از موقعیت فعلی من"
          className="w-[40px] h-[40px] rounded-[8px] bg-white border border-[#DFE3EB] text-[#687385] hover:text-[#D92D43] hover:border-[#D92D43] flex items-center justify-center shrink-0 shadow-sm disabled:opacity-60 transition-colors cursor-pointer"
        >
          {isLocating ? (
            <span className="w-4 h-4 border-2 border-[#DFE3EB] border-t-[#D92D43] rounded-full animate-spin"></span>
          ) : (
            <Crosshair className="w-4 h-4" />
          )}
        </button>
      </form>

      {/* نتایج جستجو */}
      {results.length > 0 && showResults && (
        <div
          dir="rtl"
          className="absolute top-[54px] right-3 left-14 z-[1100] bg-white rounded-[8px] border border-[#DFE3EB] shadow-lg overflow-hidden max-h-[180px] overflow-y-auto"
        >
          {results.map((result, index) => (
            <button
              key={index}
              type="button"
              onClick={() => selectResult(result)}
              className="w-full text-right px-3.5 py-2.5 border-b border-[#F1F3F7] last:border-b-0 hover:bg-[#FFF0F2] transition-colors cursor-pointer"
            >
              <p className="text-[12px] font-bold text-[#1D2433] leading-5 line-clamp-1">
                {result.display_name.split(",")[0]}
              </p>
              <p className="text-[11px] text-[#687385] leading-5 line-clamp-1">
                {result.display_name}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* ---- نقشه (LTR برای سازگاری داخلی لیفلت) ---- */}
      <div dir="ltr">
        <MapContainer
          center={[35.6892, 51.389]} // تهران
          zoom={12}
          scrollWheelZoom
          className="h-[300px] sm:h-[340px] w-full"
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
              icon={pinIcon}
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

      {/* ---- نوار وضعیت: آدرس تشخیص‌داده‌شده + مختصات ---- */}
      <div
        dir="rtl"
        className="flex items-center justify-between gap-3 px-4 py-3 border-t border-[#DFE3EB] bg-white"
      >
        {position ? (
          <>
            <div className="flex items-center gap-2 text-[11px] text-[#687385] min-w-0">
              <MapPin className="w-4 h-4 text-[#D92D43] shrink-0" />
              {isReversing ? (
                <span>در حال تشخیص آدرس...</span>
              ) : (
                <span className="truncate">
                  {mapAddress || "آدرس تشخیص داده نشد؛ مختصات ثبت شد."}
                </span>
              )}
            </div>
            <span className="text-[11px] font-bold text-[#1D2433] shrink-0" dir="ltr">
              {toPersianDigits(position.lat.toFixed(4))}، {toPersianDigits(position.lng.toFixed(4))}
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