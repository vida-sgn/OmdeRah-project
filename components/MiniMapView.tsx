// components/MiniMapView.tsx
"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { brandPinIcon } from "@/components/map/pinIcon";

// هر بار مختصات تغییر کرد، نقشه روی آن مرکز شود
function SetView({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], 14);
  }, [map, lat, lng]);
  return null;
}

export default function MiniMapView({ lat, lng }: { lat: number; lng: number }) {
  return (
    <div dir="ltr" className="overflow-hidden rounded-[10px] border border-[#DFE3EB]">
      <MapContainer center={[lat, lng]} zoom={14} scrollWheelZoom={false} className="h-[220px] w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <SetView lat={lat} lng={lng} />
        <Marker position={[lat, lng]} icon={brandPinIcon} />
      </MapContainer>
    </div>
  );
}
