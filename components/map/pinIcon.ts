// components/map/pinIcon.ts
import L from "leaflet";

/** پین قرمز برند برای نقشه‌ها؛ بدون وابستگی به آیکون‌های پیش‌فرض لیفلت */
export const brandPinIcon = L.divIcon({
  className: "",
  html: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12z" fill="#D92D43" stroke="#ffffff" stroke-width="1.6"/>
    <circle cx="12" cy="10" r="2.6" fill="#ffffff"/>
  </svg>`,
  iconSize: [34, 34],
  iconAnchor: [17, 32],
});

export default brandPinIcon;
