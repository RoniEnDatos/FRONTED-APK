import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// 📍 Icono minimalista estilo Google Maps
const markerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [38, 38],
  iconAnchor: [19, 38],
  popupAnchor: [0, -30],
});

function MapaUbicacion({ lat, lng, titulo = "Ubicación registrada" }) {
  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);

  if (isNaN(latNum) || isNaN(lngNum)) {
    return (
      <p className="text-gray-500 italic">
        No se registró ubicación en esta inspección.
      </p>
    );
  }

  return (
    <div className="w-full mt-6">
      {/* CONTENEDOR DE TARJETA */}
      <div
        className="
          bg-white 
          rounded-2xl 
          shadow-md 
          border border-gray-200 
          overflow-hidden
          transition-all 
          duration-300 
          hover:shadow-xl 
        "
      >
        {/* MAPA CLARO Y PROFESIONAL */}
        <div className="h-[300px] w-full">
          <MapContainer
            center={[latNum, lngNum]}
            zoom={17}
            scrollWheelZoom={false}
            className="h-full w-full"
            style={{ zIndex: 1 }}
          >
            {/* Estilo claro tradicional de OpenStreetMap */}
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Marker position={[latNum, lngNum]} icon={markerIcon}>
              <Popup>
                <div className="font-medium text-gray-800 text-sm">{titulo}</div>
                <div className="text-xs text-gray-500">
                  {latNum.toFixed(6)}, {lngNum.toFixed(6)}
                </div>
              </Popup>
            </Marker>
          </MapContainer>
        </div>

        {/* FOOTER CON BOTÓN */}
        <div className="text-center py-3 bg-gray-50 border-t">
          <a
            href={`https://www.google.com/maps?q=${latNum},${lngNum}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 text-sm font-medium hover:text-blue-800 transition-colors"
          >
            Ver en Google Maps →
          </a>
        </div>
      </div>
    </div>
  );
}

export default MapaUbicacion;
