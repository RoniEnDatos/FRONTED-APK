import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Icono minimalista Google Maps
const markerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -28],
});

export default function MapaGeneralReportes({ reportes }) {
  if (!reportes || reportes.length === 0)
    return <p className="text-gray-500 italic">No hay reportes con ubicación.</p>;

  const primer = reportes.find(r => r.latitud && r.longitud);
  if (!primer) return <p className="text-gray-500 italic">Sin coordenadas válidas.</p>;

  const lat0 = parseFloat(primer.latitud);
  const lng0 = parseFloat(primer.longitud);

  return (
    <div className="w-full mt-6">
      <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden">

        <div className="px-5 py-3 border-b bg-gray-50">
          <h3 className="font-semibold text-gray-700">Mapa General de Inspecciones</h3>
          <p className="text-xs text-gray-500">Ubicaciones capturadas automáticamente</p>
        </div>

        <div className="h-[400px]">
          <MapContainer
            center={[lat0, lng0]}
            zoom={14}
            scrollWheelZoom={false}
            className="h-full w-full"
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {reportes
              .filter(r => r.latitud && r.longitud)
              .map(r => (
                <Marker
                  key={r.reporteId}
                  position={[parseFloat(r.latitud), parseFloat(r.longitud)]}
                  icon={markerIcon}
                >
                  <Popup>
                    <strong>{r.tipoInspeccion}</strong>
                    <br />
                    {r.usuarioCreador}
                    <br />
                    {parseFloat(r.latitud).toFixed(5)}, {parseFloat(r.longitud).toFixed(5)}
                  </Popup>
                </Marker>
              ))}
          </MapContainer>
        </div>

        <div className="text-center py-3 bg-gray-50 border-t">
          <p className="text-xs text-gray-600">Mapa basado en reportes pendientes</p>
        </div>
      </div>
    </div>
  );
}
