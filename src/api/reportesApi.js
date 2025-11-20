// src/api/reportesApi.js
import axiosClient from "./axiosClient";

export const getReportes = async () => {
  const res = await axiosClient.get("/reportes");
  return res.data;
};

// 🔹 Detalle por ID
export const getReporteById = async (id) => {
  const res = await axiosClient.get(`/reportes/${id}`);
  return res.data;
};

/**
 * 🔹 NUEVO: estadísticas de reportes para el dashboard
 * Respuesta esperada:
 * {
 *   "total": 8,
 *   "ultimos_30_dias": 5,
 *   "por_estado": [
 *     { "estado": "ABIERTO", "total": 2 },
 *     { "estado": "EN_PROCESO", "total": 3 },
 *     { "estado": "CERRADO", "total": 3 }
 *   ]
 * }
 */
export const getReportesStats = async () => {
  const res = await axiosClient.get("/reportes/stats");
  return res.data;
};
