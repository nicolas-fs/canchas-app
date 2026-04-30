// src/components/maps/MapaCancha.tsx — Mapa con Leaflet (Client Component)
"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";

interface MapaCanchaProps {
  lat: number;
  lng: number;
  nombre: string;
}

// Componente interno que usa Leaflet
function MapaCanchaInterno({ lat, lng, nombre }: MapaCanchaProps) {
  // Importar CSS de Leaflet solo en el cliente
  useEffect(() => {
    // Leaflet necesita el CSS en runtime
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
  }, []);

  const { MapContainer, TileLayer, Marker, Popup } = require("react-leaflet");
  const L = require("leaflet");

  // Icono personalizado
  const icon = L.divIcon({
    html: `<div style="background:#16a34a;width:32px;height:32px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)"><span style="transform:rotate(45deg);font-size:14px">⚽</span></div>`,
    className: "",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
  });

  return (
    <MapContainer
      center={[lat, lng]}
      zoom={15}
      style={{ height: "250px", width: "100%" }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[lat, lng]} icon={icon}>
        <Popup>{nombre}</Popup>
      </Marker>
    </MapContainer>
  );
}

// Deshabilitar SSR para Leaflet
export default dynamic(() => Promise.resolve(MapaCanchaInterno), {
  ssr: false,
  loading: () => (
    <div className="h-64 bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
      <span className="text-gray-400 text-sm">Cargando mapa...</span>
    </div>
  ),
});
