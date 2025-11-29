// src/api/alertasApi.js
import axiosClient from "./axiosClient";

/**
 * Estadísticas generales de alertas para el dashboard del admin.
 * GET /alertas/stats
 */
export const getAlertasStats = async (params = {}) => {
  const res = await axiosClient.get("/alertas/stats", { params });
  return res.data;
};

/**
 * Resumen de desempeño de la IA (precisión, falsos positivos, etc.).
 * GET /alertas/ia/stats-resumen
 */
export const getIaStatsResumen = async (params = {}) => {
  const res = await axiosClient.get("/alertas/ia/stats-resumen", { params });
  return res.data;
};

/**
 * Timeline de alertas IA por día (para gráfica de línea).
 * GET /alertas/ia/timeline
 * params.dias opcional (por defecto 7)
 */
export const getIaTimeline = async (params = {}) => {
  const res = await axiosClient.get("/alertas/ia/timeline", { params });
  return res.data;
};
