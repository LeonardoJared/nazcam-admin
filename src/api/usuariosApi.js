// src/api/usuariosApi.js
import axiosClient from "./axiosClient";

export const getUsuarios = async () => {
  const res = await axiosClient.get("/usuarios");
  return res.data;
};

export const createSupervisor = async (payload) => {
  const res = await axiosClient.post("/usuarios", payload);
  return res.data;
};

export const updateUsuario = async (id, payload) => {
  const res = await axiosClient.put(`/usuarios/${id}`, payload);
  return res.data;
};

export const deleteUsuario = async (id) => {
  const res = await axiosClient.delete(`/usuarios/${id}`);
  return res.data;
};

/**
 * Actualiza el estado de conexión de un usuario
 * Body: { estado: 'ACTIVO' | 'INACTIVO' }
 */
export const updateEstadoConexionUsuario = async (id, estado) => {
  const res = await axiosClient.patch(`/usuarios/${id}/estado-conexion`, {
    estado,
  });
  return res.data;
};

/**
 * 🔹 NUEVO: estadísticas de usuarios para el dashboard
 * Espera que el backend responda algo como:
 * {
 *   "total": 15,
 *   "activos": 12,
 *   "inactivos": 3,
 *   "por_rol": [
 *     { "rol": "ADMIN", "total": 1 },
 *     { "rol": "SUPERVISOR", "total": 4 },
 *     { "rol": "CIUDADANO", "total": 10 }
 *   ]
 * }
 */
export const getUsuariosStats = async () => {
  const res = await axiosClient.get("/usuarios/stats");
  return res.data;
};
