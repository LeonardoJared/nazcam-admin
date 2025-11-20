/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useState } from "react";
import { getMe } from "../api/authApi";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Leemos usuario desde sessionStorage (sobrevive a F5, pero no a cerrar pestaña)
  const [usuario, setUsuario] = useState(() => {
    try {
      const stored = sessionStorage.getItem("nazcam_usuario");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [cargando, setCargando] = useState(true);

  // Sincronizar usuario <-> sessionStorage
  useEffect(() => {
    try {
      if (usuario) {
        sessionStorage.setItem("nazcam_usuario", JSON.stringify(usuario));
      } else {
        sessionStorage.removeItem("nazcam_usuario");
      }
    } catch {
      // ignoramos errores
    }
  }, [usuario]);

  // Al montar el contexto, si hay token => llamamos a /auth/me
  useEffect(() => {
    const token = sessionStorage.getItem("nazcam_token");

    if (!token) {
      // No hay token: no hay sesión
      setUsuario(null);
      setCargando(false);
      return;
    }

    const cargarUsuario = async () => {
      try {
        const data = await getMe();
        const u = data.usuario || data;
        setUsuario(u);
      } catch (err) {
        console.error("Error al obtener /auth/me", err);
        // Importante: NO borramos token ni usuario aquí,
        // así un fallo temporal del backend no cierra sesión.
      } finally {
        setCargando(false);
      }
    };

    cargarUsuario();
  }, []);

  const logout = () => {
    sessionStorage.removeItem("nazcam_token");
    sessionStorage.removeItem("nazcam_usuario");
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, setUsuario, cargando, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
