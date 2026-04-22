// src/pages/Dashboard.jsx
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

// Importación de los componentes de indicadores
import IndicadorResumenUsuarios from "../components/epps/IndicadorResumenUsuarios";
import IndicadorGestionHallazgos from "../components/epps/IndicadorGestionHallazgos";
import IndicadorCertificaciones from "../components/epps/IndicadorCertificaciones";
import MapaReportes from "../components/epps/MapaReportes";
// import Card from "../components/ui/Card"; 

import { getUserProfile } from "../api/userApi";

function Dashboard() {
    const navigate = useNavigate();
    
    // ... (rest of the state and functions remain the same)
    const [fechasFiltro, setFechasFiltro] = useState({ inicio: null, fin: null });

    const setGlobalFechas = useCallback(({ inicio, fin }) => {
        setFechasFiltro({ inicio, fin });
    }, []);

    useEffect(() => {
        // ... (validarAcceso function remains the same)
        const validarAcceso = async () => {
            try {
                const perfil = await getUserProfile();

                // cargoId 1 y 2 NO pueden ingresar al Dashboard
                if (perfil.cargoId === 1 || perfil.cargoId === 2) {
                    navigate("/perfil");
                }
            } catch (error) {
                console.error("Error validando acceso:", error);
            }
        };

        validarAcceso();
    }, [navigate]);

    return (
        // 💡 CAMBIO CLAVE: El contenedor principal del Dashboard ahora define el ancho
        // Usamos el ancho que quieres (screen-xl) para toda la página
        <div className="space-y-12 pb-20 max-w-screen-xl mx-auto px-4"> 

            {/* =====================================================
            1️⃣ INDICADOR PRINCIPAL — RESUMEN POR USUARIO 
            ====================================================== */}
            <IndicadorResumenUsuarios setGlobalFechas={setGlobalFechas} />

            {/* =====================================================
            2️⃣ INDICADOR DE GESTIÓN DE HALLAZGOS (Ahora usará el ancho del padre)
            ====================================================== */}
            <section className="mt-10">
                <IndicadorGestionHallazgos 
                    fechaInicio={fechasFiltro.inicio}
                    fechaFin={fechasFiltro.fin}
                /> 
            </section>
            
            {/* =====================================================
            3️⃣ INDICADOR DE CERTIFICACIONES (EPPs)
            ====================================================== */}
            <section className="mt-10">
                <IndicadorCertificaciones />
            </section>

            {/* =====================================================
            4️⃣ MAPA DE GEOLOCALIZACIÓN DE REPORTES
            ====================================================== */}
            <section className="mt-10">
                <MapaReportes />
            </section>
            
        </div>
    );
}

export default Dashboard;