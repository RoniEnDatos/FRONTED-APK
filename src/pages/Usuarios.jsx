import React from "react";
import { useAuth } from "../context/AuthContext";
import PageContainer from "../components/layout/PageContainer";
import SpinnerBase from "../components/base/SpinnerBase";
import { getUsuarios } from "../api/usuariosApi";
import { getAsignacionesPorUsuario } from "../api/asignacionApi";

/**
 * Icono de ojo con visibilidad garantizada (Slate-400)
 */
const ViewIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-5 h-5 text-slate-400 group-hover:text-blue-600 transition-colors">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.644C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

function Usuarios() {
  const { authLoading } = useAuth();
  const [usuarios, setUsuarios] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [showDetalle, setShowDetalle] = React.useState(false);
  const [loadingDetalle, setLoadingDetalle] = React.useState(false);
  const [usuarioDetalle, setUsuarioDetalle] = React.useState(null);
  const [eppsAsignados, setEppsAsignados] = React.useState([]);

  React.useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        setLoading(true);
        const data = await getUsuarios();
        setUsuarios(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsuarios();
  }, []);

  const handleVerDetalle = async (usuario) => {
    try {
      setShowDetalle(true);
      setLoadingDetalle(true);
      const response = await getAsignacionesPorUsuario(usuario.id);
      setUsuarioDetalle(response.usuario);
      setEppsAsignados(response.asignaciones || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDetalle(false);
    }
  };

  if (authLoading || loading) {
    return (
      <PageContainer>
        <div className="flex justify-center items-center min-h-[60vh]"><SpinnerBase size={35} /></div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      {/* CONTENEDOR UNIFICADO (TÍTULO + TABLA) */}
      <div className="mx-4 bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden mt-6">
        
        {/* Cabecera Interna de la Tarjeta */}
        <div className="px-10 py-8 border-b border-slate-100 bg-slate-50/30">
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Usuarios</h1>
          <p className="text-slate-400 text-xs font-medium mt-1 uppercase tracking-widest">Listado general de registrados</p>
        </div>

        {/* Tabla de Ancho Completo */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-white border-b border-slate-100">
                <th className="px-10 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">ID</th>
                <th className="px-10 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Usuario</th>
                <th className="px-10 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Nombre Completo</th>
                <th className="px-10 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Empresa / Cargo</th>
                <th className="px-10 py-5 text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {usuarios.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-10 py-6 text-sm font-medium text-slate-300">#{u.id}</td>
                  <td className="px-10 py-6">
                    <span className="text-sm font-semibold text-blue-600 bg-blue-50/50 px-3 py-1.5 rounded-xl uppercase tracking-tighter">
                      {u.usuario}
                    </span>
                  </td>
                  <td className="px-10 py-6 text-sm font-bold text-slate-700">{u.nombre} {u.apellidos}</td>
                  <td className="px-10 py-6">
                    <div className="text-sm font-bold text-slate-800 leading-none">{u.empresaNombre}</div>
                    <div className="text-[11px] font-medium text-slate-400 mt-1.5 uppercase tracking-tight">{u.cargoNombre}</div>
                  </td>
                  <td className="px-10 py-6 text-center">
                    <button
                      onClick={() => handleVerDetalle(u)}
                      className="inline-flex items-center justify-center w-10 h-10 rounded-2xl hover:bg-white hover:shadow-md border border-transparent hover:border-slate-100 transition-all group"
                    >
                      <ViewIcon />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL GERENCIAL DE EPPS (ESTILO CARD IMAGEN) */}
      {showDetalle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/10 backdrop-blur-sm">
          <div className="relative bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-300 border border-slate-100">
            {loadingDetalle ? (
              <div className="p-24 flex justify-center"><SpinnerBase size={30} /></div>
            ) : (
              <>
                <div className="p-10 border-b border-slate-50 relative">
                  <button onClick={() => setShowDetalle(false)} className="absolute top-8 right-8 text-slate-300 hover:text-slate-500">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                  <div className="flex items-center gap-6">
                    <div className="h-16 w-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-xl font-bold shadow-xl shadow-blue-100 uppercase">
                      {usuarioDetalle?.nombre?.charAt(0)}{usuarioDetalle?.apellidos?.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 tracking-tight leading-none">{usuarioDetalle?.nombre} {usuarioDetalle?.apellidos}</h3>
                      <p className="text-slate-500 text-sm mt-2 font-medium">{usuarioDetalle?.cargoNombre} • {usuarioDetalle?.empresaNombre}</p>
                    </div>
                  </div>
                </div>

                <div className="p-10 bg-slate-50/30">
                  <div className="flex items-center gap-4 mb-8">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">EPPS ASIGNADOS</h4>
                    <div className="h-px flex-1 bg-slate-100"></div>
                    <span className="text-[10px] font-bold bg-slate-900 text-white px-3 py-1 rounded-lg">
                      {eppsAsignados.length} Items
                    </span>
                  </div>
                  
                  <div className="max-h-[300px] overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                    {eppsAsignados.length > 0 ? (
                      eppsAsignados.map((epp) => (
                        <div key={epp.id} className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm hover:border-blue-400 transition-all duration-300">
                          <div className="flex justify-between items-start mb-3">
                            <span className="text-sm font-bold text-slate-800 tracking-tight">{epp.catalogoNombre}</span>
                            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest italic">Interno</span>
                          </div>
                          <div className="flex justify-between items-end">
                            <div className="flex flex-col">
                              <span className="text-slate-400 font-bold uppercase text-[9px]">S/N</span>
                              <span className="text-slate-600 font-medium text-[11px]">{epp.serieFabricante || 'No registrado'}</span>
                            </div>
                            <div className="text-right flex flex-col">
                              <span className="text-slate-400 font-bold uppercase text-[9px]">Código</span>
                              <span className="text-sm font-black text-slate-900 tracking-tighter">{epp.codigoEmpresa || '—'}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-12 text-center text-slate-400 text-sm font-medium italic">Sin EPPS vinculados.</div>
                    )}
                  </div>
                </div>

                <div className="px-10 py-6 bg-white flex justify-end">
                  <button
                    onClick={() => setShowDetalle(false)}
                    className="w-full py-4 bg-slate-900 text-white text-[11px] font-bold rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-slate-100 uppercase tracking-widest"
                  >
                    Cerrar Vista
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </PageContainer>
  );
}

export default Usuarios;