// src/api/camarasApi.js
import axiosClient from "./axiosClient";

export const getCamaras = async () => {
  const res = await axiosClient.get("/camaras");
  return res.data;
};

export const createCamara = async (camara) => {
  const res = await axiosClient.post("/camaras", camara);
  return res.data;
};

export const updateCamara = async (id, camara) => {
  const { nombre, ubicacion, url_stream } = camara;
  const res = await axiosClient.put(`/camaras/${id}`, {
    nombre,
    ubicacion,
    url_stream,
  });
  return res.data;
};


export const deleteCamara = async (id) => {
  const res = await axiosClient.delete(`/camaras/${id}`);
  return res.data;
};

/**
 * Revisa el estado de una cámara (fuerza un re-chequeo contra RTSP).
 * GET /camaras/:id/check-estado
 */
export const checkEstadoCamara = async (id) => {
  const res = await axiosClient.get(`/camaras/${id}/check-estado`);
  return res.data;
};

/**
 * Actualiza el estado de conexión de una cámara
 * Body: { estado: 'ACTIVA' | 'INACTIVA' }
 */
export const updateEstadoCamara = async (id, estado) => {
  const res = await axiosClient.patch(`/camaras/${id}/estado-conexion`, {
    estado,
  });
  return res.data;
};

/**
 * 🔹 NUEVO: estadísticas de cámaras para el dashboard
 * Respuesta esperada:
 * {
 *   "total": 6,
 *   "activas": 4,
 *   "inactivas": 2,
 *   "por_zona": [
 *     { "zona": "Plaza", "total": 2 },
 *     { "zona": "Centro", "total": 4 }
 *   ]
 * }
 */
export const getCamarasStats = async () => {
  const res = await axiosClient.get("/camaras/stats");
  return res.data;
};
