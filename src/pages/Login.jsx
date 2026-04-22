import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginApi } from "../api/authApi";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [usuario, setUsuario] = useState("");
  const [contrasenia, setContrasenia] = useState("");
  const [mostrarContra, setMostrarContra] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ==========================================================
  // ENVÍO DEL FORMULARIO
  // ==========================================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginApi(usuario, contrasenia);

      // Guarda token globalmente
      login(data.token);

      navigate("/perfil");
    } catch (_err) {
      setError("Credenciales incorrectas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">

      {/* Tarjeta de login */}
      <div className="bg-white w-full max-w-md shadow-xl rounded-xl p-8">

        {/* Título */}
        <h2 className="text-3xl font-extrabold text-center mb-8 text-gray-900">
          Iniciar Sesión
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Campo Usuario */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Usuario
            </label>
            <input
              type="text"
              required
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 
                         focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition"
              placeholder="Ingresa tu usuario"
            />
          </div>

          {/* Campo Contraseña */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Contraseña
            </label>

            <div className="relative">
              <input
                type={mostrarContra ? "text" : "password"}
                required
                value={contrasenia}
                onChange={(e) => setContrasenia(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 
                           focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition"
                placeholder="Ingresa tu contraseña"
              />

              {/* Botón OJITO (pero sin íconos) */}
              <button
                type="button"
                onClick={() => setMostrarContra(!mostrarContra)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs
                           text-blue-700 hover:underline"
              >
                {mostrarContra ? "Ocultar" : "Mostrar"}
              </button>
            </div>
          </div>

          {/* Mensaje de error */}
          {error && (
            <p className="text-center text-red-600 text-sm font-medium">
              {error}
            </p>
          )}

          {/* Botón Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-blue-700 text-white py-3 rounded-lg font-semibold
                        transition hover:bg-blue-800 ${
                          loading ? "opacity-70 cursor-not-allowed" : ""
                        }`}
          >
            {loading ? "Validando..." : "Acceder al Sistema"}
          </button>
        </form>

        {/* Pie */}
        <p className="text-center text-xs text-gray-400 mt-6">
          Sistema de Login
        </p>
      </div>
    </div>
  );
}

export default Login;
