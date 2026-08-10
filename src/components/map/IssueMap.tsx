import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Issue } from "../../types";

// Fix default Leaflet icon paths
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface IssueMapProps {
  issues?: Issue[];
  selectedLocation?: { lat: number; lng: number } | null;
  onSelectLocation?: (lat: number, lng: number) => void;
  interactive?: boolean;
  height?: string;
}

export const IssueMap: React.FC<IssueMapProps> = ({
  issues = [],
  selectedLocation,
  onSelectLocation,
  interactive = true,
  height = "400px",
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const tempMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstanceRef.current) {
      const initialLat = selectedLocation?.lat || (issues.length > 0 ? issues[0].latitude : 37.7749);
      const initialLng = selectedLocation?.lng || (issues.length > 0 ? issues[0].longitude : -122.4194);

      const map = L.map(mapRef.current, {
        center: [initialLat, initialLng],
        zoom: 13,
        zoomControl: interactive,
        dragging: interactive,
        touchZoom: interactive,
        scrollWheelZoom: interactive,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      markersGroupRef.current = L.layerGroup().addTo(map);

      if (onSelectLocation && interactive) {
        map.on("click", (e: L.LeafletMouseEvent) => {
          onSelectLocation(e.latlng.lat, e.latlng.lng);
        });
      }

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersGroupRef.current) return;

    markersGroupRef.current.clearLayers();

    issues.forEach((issue) => {
      const colorMap: Record<string, string> = {
        Critical: "#ef4444",
        High: "#f97316",
        Medium: "#0284c7",
        Low: "#64748b",
      };
      const markerColor = colorMap[issue.severity] || "#0284c7";

      const customIcon = L.divIcon({
        className: "custom-div-icon",
        html: `<div style="background-color: ${markerColor}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 6px rgba(0,0,0,0.4);"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });

      const marker = L.marker([issue.latitude, issue.longitude], { icon: customIcon });

      const popupContent = `
        <div style="font-family: sans-serif; font-size: 12px; color: #0f172a; max-width: 220px;">
          <div style="font-weight: 700; font-size: 13px; margin-bottom: 4px;">${issue.title}</div>
          <div style="margin-bottom: 4px; font-size: 11px; color: #475569;">
            Category: <strong>${issue.category}</strong> | Priority: <strong>${issue.priority_score}</strong>
          </div>
          <div style="margin-bottom: 6px; font-size: 11px; color: #64748b;">${issue.address || "Location logged"}</div>
          <a href="/issues/${issue.id}" style="color: #0284c7; font-weight: 600; text-decoration: none;">View Issue Details &rarr;</a>
        </div>
      `;

      marker.bindPopup(popupContent);
      markersGroupRef.current?.addLayer(marker);
    });

    // Selected location pin
    if (selectedLocation) {
      if (tempMarkerRef.current) {
        tempMarkerRef.current.setLatLng([selectedLocation.lat, selectedLocation.lng]);
      } else {
        const pinIcon = L.divIcon({
          className: "selected-pin-icon",
          html: `<div style="background-color: #38bdf8; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(56,189,248,0.8); animation: pulse 1.5s infinite;"></div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });
        tempMarkerRef.current = L.marker([selectedLocation.lat, selectedLocation.lng], {
          icon: pinIcon,
          draggable: Boolean(onSelectLocation),
        }).addTo(mapInstanceRef.current);

        if (onSelectLocation) {
          tempMarkerRef.current.on("dragend", (e: any) => {
            const position = e.target.getLatLng();
            onSelectLocation(position.lat, position.lng);
          });
        }
      }
      mapInstanceRef.current.panTo([selectedLocation.lat, selectedLocation.lng]);
    }
  }, [issues, selectedLocation]);

  return (
    <div
      ref={mapRef}
      style={{ height, width: "100%" }}
      className="rounded-2xl border border-slate-800 shadow-inner overflow-hidden z-10"
    />
  );
};
