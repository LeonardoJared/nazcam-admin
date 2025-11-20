// src/api/alertasApi.js
import axiosClient from "./axiosClient";

/**
 * Obtiene estadísticas de alertas para el dashboard del admin.
 * Llama a GET /alertas/stats
 * Opcionalmente puedes pasar { desde, hasta } como filtro por fecha_creacion.
 */
export const getAlertasStats = async (params = {}) => {
  const res = await axiosClient.get("/alertas/stats", {
    params,
  });
  return res.data;
};
