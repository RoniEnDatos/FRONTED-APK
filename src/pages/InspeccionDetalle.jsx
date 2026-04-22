import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  FiArrowLeft,
  FiCamera,
  FiCheck,
  FiX,
  FiTrash2,
  FiSave,
  FiEdit3,
  FiFileText,
  FiCheckCircle,
  FiInfo
} from "react-icons/fi";

import {
  getCatalogosPorProceso,
  registrarInspeccion,
} from "../api/inspeccionApi";

import CameraModal from "../components/inspecciones/CameraModal";
import SpinnerBase from "../components/base/SpinnerBase";
import LoadingModal from "../components/base/LoadingModal";
import SuccessModal from "../components/base/SuccessModal";

import PoliticaHSEModal from "../components/inspecciones/PoliticaHSEModal";
import { useAuth } from "../context/AuthContext";


// ===============================
// FORMATEADOR SIN CAMBIAR LA FECHA
// ===============================
const formatoFecha = (iso) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`; // respeta EXACTAMENTE backend
};


export default function InspeccionDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { perfil } = useAuth();

  const [catalogos, setCatalogos] = useState([]);
  const [respuestas, setRespuestas] = useState({});
  const [fotos, setFotos] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [catalogoActivo, setCatalogoActivo] = useState(null);
  const [ubicacion, setUbicacion] = useState(null);
  const [observacionGeneral, setObservacionGeneral] = useState("");
  const [loading, setLoading] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  // Política HSE
  const [politicaAbierta, setPoliticaAbierta] = useState(false);
  const [aceptacionTexto, setAceptacionTexto] = useState("");

  const generarTextoAceptacion = () =>
    `Yo ${perfil?.nombre} ${perfil?.apellidos} acepto la Política HSE.`;

  // ============================
  // CARGA INICIAL
  // ============================
  useEffect(() => {
    async function cargar() {
      try {
        const data = await getCatalogosPorProceso(id);

        // agregar control popover
        setCatalogos(data.map((c) => ({ ...c, showCert: false })));

        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setUbicacion({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            });
          },
          () => console.error("Ubicación no habilitada.")
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    cargar();
  }, [id]);


  // ============================
  // RESPUESTAS SI / NO
  // ============================
  const handleRespuesta = (catalogoId, preguntaId, valor) => {
    setRespuestas((prev) => ({
      ...prev,
      [catalogoId]: {
        ...prev[catalogoId],
        [preguntaId]: valor,
      },
    }));
  };


  // ============================
  // FOTO
  // ============================
  const abrirCamara = (catalogo) => {
    setCatalogoActivo(catalogo);
    setModalOpen(true);
  };

  const handleCaptura = (base64) => {
    if (!catalogoActivo) return;

    setFotos((prev) => ({
      ...prev,
      [catalogoActivo.catalogoId]: base64.split(",")[1],
    }));

    setModalOpen(false);
  };


  // ============================
  // REGISTRAR
  // ============================
  const handleRegistrar = async () => {
    if (!aceptacionTexto) return alert("Debe aceptar la Política HSE.");
    if (!ubicacion) return alert("Debe permitir ubicación.");

    for (let c of catalogos) {
      if (c.requiereFoto && !fotos[c.catalogoId]) {
        return alert(`Falta la foto de: ${c.catalogoNombre}`);
      }

      for (let p of c.preguntas) {
        if (!respuestas[c.catalogoId]?.[p.id]) {
          return alert(`Debe responder: ${p.nombre}`);
        }
      }
    }

    const payload = {
      tipoInspeccionId: Number(id),
      registroActivoId:
        catalogos.length > 0 ? catalogos[0].datoActivoAsignado.registroActivoId : 0,
      observacionGeneral,
      aceptacionPoliticaHSE: aceptacionTexto,
      latitud: String(ubicacion.lat),
      longitud: String(ubicacion.lng),
      respuestas: [],
      fotos: [],
    };

    catalogos.forEach((c) => {
      c.preguntas.forEach((p) => {
        payload.respuestas.push({
          preguntaId: p.id,
          preguntaTexto: p.nombre,
          respuesta: respuestas[c.catalogoId][p.id] === "SI",
          diasVencimiento: null,
          registroActivoId: c.datoActivoAsignado.registroActivoId,
        });
      });
    });

    catalogos.forEach((c) => {
      if (fotos[c.catalogoId]) {
        payload.fotos.push({
          registroActivoId: c.datoActivoAsignado.registroActivoId,
          fotoBase64: fotos[c.catalogoId],
        });
      }
    });

    setIsSaving(true);
    try {
      await registrarInspeccion(payload);
      setSuccessOpen(true);
    } catch (err) {
      alert("Error al registrar.");
    } finally {
      setIsSaving(false);
    }
  };


  if (loading) return <SpinnerBase />;


  // ============================
  // RENDER FINAL
  // ============================
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* Modal política */}
      <PoliticaHSEModal
        abierto={politicaAbierta}
        onSalir={() => setPoliticaAbierta(false)}
        onAceptar={() => {
          setAceptacionTexto(generarTextoAceptacion());
          setPoliticaAbierta(false);
        }}
      />

      {/* HEADER */}
      <header className="sticky top-0 bg-white border-b border-gray-200 z-10">
        <div className="max-w-4xl mx-auto py-3 px-4 flex items-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-800 text-sm"
          >
            <FiArrowLeft className="mr-1" /> Regresar
          </button>
        </div>
      </header>

      {/* CONTENIDO */}
      <main className="flex-grow p-4 max-w-4xl mx-auto w-full space-y-4">

        {catalogos.map((cat) => (
          <section
            key={cat.catalogoId}
            className="bg-white rounded-lg p-5 shadow-sm border border-gray-200"
          >
            {/* HEADER DEL ACTIVO */}
            <div className="flex justify-between items-start border-b border-gray-100 pb-3">

              <div>
                <div className="flex items-center gap-2">

                  <h2 className="text-base font-semibold text-gray-800">
                    {cat.catalogoNombre}
                  </h2>

                  {/* ICONO DE CERTIFICACIÓN */}
                  {cat.certificacion && (
                    <div className="relative">
                      <button
                        onClick={() =>
                          setCatalogos(prev =>
                            prev.map(c =>
                              c.catalogoId === cat.catalogoId
                                ? { ...c, showCert: !c.showCert }
                                : c
                            )
                          )
                        }
                        className="p-[4px] rounded-full bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 transition"
                        title="Ver certificación"
                      >
                        <FiInfo size={14} />
                      </button>

                      {/* POPOVER */}
                      {cat.showCert && (
                        <div className="absolute left-0 mt-2 w-52 bg-white border border-gray-200 shadow-xl rounded-lg p-3 text-xs z-20">

                          <p className="text-gray-700">
                            <strong>Vence:</strong>{" "}
                            {formatoFecha(cat.certificacion.fechaVencimiento)}
                          </p>

                          <p className="text-gray-700 mt-1">
                            <strong>Días restantes:</strong>{" "}
                            {cat.certificacion.diasRestantes}
                          </p>

                          <button
                            onClick={() =>
                              setCatalogos(prev =>
                                prev.map(c =>
                                  c.catalogoId === cat.catalogoId
                                    ? { ...c, showCert: false }
                                    : c
                                )
                              )
                            }
                            className="mt-3 w-full border rounded-md py-1 text-gray-600 hover:bg-gray-100"
                          >
                            Cerrar
                          </button>

                        </div>
                      )}
                    </div>
                  )}

                </div>

                {cat.datoActivoAsignado?.codigoEmpresa && (
                  <p className="text-xs text-gray-500 mt-1">
                    Cód: {cat.datoActivoAsignado.codigoEmpresa}
                  </p>
                )}
              </div>

              {/* FOTO */}
              <div className="flex items-center gap-2">
                {fotos[cat.catalogoId] && (
                  <div className="relative w-12 h-12">
                    <img
                      src={`data:image/jpeg;base64,${fotos[cat.catalogoId]}`}
                      className="w-full h-full rounded-md border border-gray-300 object-cover"
                      alt="Foto"
                    />

                    <button
                      className="absolute -top-1 -right-1 bg-red-500 text-white w-4 h-4 rounded-full text-[8px]"
                      onClick={() =>
                        setFotos(prev => {
                          const cp = { ...prev };
                          delete cp[cat.catalogoId];
                          return cp;
                        })
                      }
                    >
                      <FiTrash2 size={8} />
                    </button>
                  </div>
                )}

                <button
                  onClick={() => abrirCamara(cat)}
                  className={`px-3 py-1 text-xs rounded-md border transition flex items-center gap-1 ${
                    fotos[cat.catalogoId]
                      ? "border-blue-400 bg-blue-50 text-blue-700"
                      : "border-blue-300 text-blue-500 hover:bg-blue-50"
                  }`}
                >
                  <FiCamera size={12} />
                  {fotos[cat.catalogoId] ? "Rehacer foto" : "Tomar foto"}
                </button>
              </div>
            </div>

            {/* PREGUNTAS */}
            {cat.preguntas.map((p) => (
              <div key={p.id} className="mt-4">
                <p className="text-sm font-medium text-gray-700">
                  {p.nombre} <span className="text-red-500">*</span>
                </p>

                <div className="flex gap-2 mt-2">
                  <button
                    className={`flex-1 py-1 text-xs rounded-lg border ${
                      respuestas[cat.catalogoId]?.[p.id] === "SI"
                        ? "bg-green-50 text-green-700 border-green-400"
                        : "border-gray-300"
                    }`}
                    onClick={() => handleRespuesta(cat.catalogoId, p.id, "SI")}
                  >
                    <FiCheck size={12} className="inline mr-1" /> Sí
                  </button>

                  <button
                    className={`flex-1 py-1 text-xs rounded-lg border ${
                      respuestas[cat.catalogoId]?.[p.id] === "NO"
                        ? "bg-red-50 text-red-700 border-red-400"
                        : "border-gray-300"
                    }`}
                    onClick={() => handleRespuesta(cat.catalogoId, p.id, "NO")}
                  >
                    <FiX size={12} className="inline mr-1" /> No
                  </button>
                </div>
              </div>
            ))}
          </section>
        ))}

        {/* OBSERVACIÓN GENERAL */}
        <section className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-800 mb-2">
            <FiEdit3 className="inline mr-1" /> Observación General
          </h3>

          <textarea
            rows={3}
            className="w-full border border-gray-200 rounded-lg p-2 text-sm"
            placeholder="Opcional…"
            value={observacionGeneral}
            onChange={(e) => setObservacionGeneral(e.target.value)}
          />

          {/* POLÍTICA */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-1">
              <FiFileText className="text-base" /> Aceptación de Política HSE
            </h3>

            {aceptacionTexto ? (
              <div className="border border-green-300 bg-green-50 p-3 rounded-lg flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-medium text-green-700">
                  <FiCheckCircle className="text-xl" /> Política Aceptada
                </span>

                <button
                  onClick={() => setPoliticaAbierta(true)}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Ver Política
                </button>
              </div>
            ) : (
              <div className="border border-gray-300 bg-gray-50 p-3 rounded-lg flex items-center justify-between">
                <p className="text-sm text-gray-600 font-medium">
                  Debe aceptar la Política HSE.
                </p>

                <button
                  onClick={() => setPoliticaAbierta(true)}
                  className="bg-blue-500 hover:bg-blue-600 text-white text-sm py-1 px-4 rounded-lg"
                >
                  Aceptar
                </button>
              </div>
            )}
          </div>

          <div className="flex justify-center">
            <button
              onClick={handleRegistrar}
              disabled={!aceptacionTexto}
              className={`mt-6 bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-8 rounded-lg flex items-center gap-2 ${
                !aceptacionTexto && "opacity-50 cursor-not-allowed"
              }`}
            >
              <FiSave /> Registrar Inspección
            </button>
          </div>
        </section>

      </main>

      {/* MODALES */}
      <CameraModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCapture={handleCaptura}
      />

      <LoadingModal isOpen={isSaving} />

      <SuccessModal
        isOpen={successOpen}
        onClose={() => {
          setSuccessOpen(false);
          navigate("/perfil");
        }}
      />
    </div>
  );
}
