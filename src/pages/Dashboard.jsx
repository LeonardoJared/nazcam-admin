// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  CircularProgress,
  Stack,
  Chip,
  Divider,
  LinearProgress,
} from "@mui/material";

import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import GroupIcon from "@mui/icons-material/Group";
import VideocamIcon from "@mui/icons-material/Videocam";
import DescriptionIcon from "@mui/icons-material/Description";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import InsightsIcon from "@mui/icons-material/Insights";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import SmartToyIcon from "@mui/icons-material/SmartToy";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";

import {
  getAlertasStats,
  getIaStatsResumen,
  getIaTimeline,
} from "../api/alertasApi";
import { getUsuariosStats } from "../api/usuariosApi";
import { getCamarasStats } from "../api/camarasApi";
import { getReportesStats } from "../api/reportesApi";

const RIESGO_COLORS = {
  ALTO: "#ef4444",
  MEDIO: "#f97316",
  BAJO: "#22c55e",
  DEFAULT: "#9ca3af",
};

const ORIGEN_COLORS = {
  IA: "#6366f1",
  CIUDADANO: "#22c55e",
  SUPERVISOR: "#f97316",
  DEFAULT: "#9ca3af",
};

const Dashboard = () => {
  const [alertasStats, setAlertasStats] = useState(null);
  const [iaStats, setIaStats] = useState(null);
  const [iaTimeline, setIaTimeline] = useState([]);

  const [usuariosStats, setUsuariosStats] = useState(null);
  const [camarasStats, setCamarasStats] = useState(null);
  const [reportesStats, setReportesStats] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdate, setLastUpdate] = useState(null);

  const cargarTodo = async () => {
    setCargando(true);
    setError("");

    try {
      const alertasRes = await getAlertasStats();
      setAlertasStats(alertasRes);
    } catch (err) {
      console.error("Error al cargar estadísticas de alertas:", err);
      const msg =
        err?.response?.data?.msg ||
        err?.response?.data?.message ||
        "No se pudieron cargar las estadísticas de alertas.";
      setError(msg);
      setCargando(false);
      return;
    }

    // IA: stats + timeline
    try {
      const iaRes = await getIaStatsResumen();
      setIaStats(iaRes);
    } catch (err) {
      console.warn("No se pudieron cargar stats de IA:", err);
    }

    try {
      const tlRes = await getIaTimeline({ dias: 7 });
      setIaTimeline(Array.isArray(tlRes) ? tlRes : []);
    } catch (err) {
      console.warn("No se pudo cargar timeline IA:", err);
    }

    try {
      const usuariosRes = await getUsuariosStats();
      setUsuariosStats(usuariosRes);
    } catch (err) {
      console.warn("No se pudieron cargar stats de usuarios:", err);
    }

    try {
      const camarasRes = await getCamarasStats();
      setCamarasStats(camarasRes);
    } catch (err) {
      console.warn("No se pudieron cargar stats de cámaras:", err);
    }

    try {
      const reportesRes = await getReportesStats();
      setReportesStats(reportesRes);
    } catch (err) {
      console.warn("No se pudieron cargar stats de reportes:", err);
    }

    setLastUpdate(new Date());
    setCargando(false);
  };

  useEffect(() => {
    cargarTodo();
    const id = setInterval(cargarTodo, 30000); // refresco cada 30s
    return () => clearInterval(id);
  }, []);

  if (cargando && !alertasStats) {
    return (
      <Box
        sx={{
          p: 3,
          height: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 2,
        }}
      >
        <CircularProgress size={28} />
        <Typography variant="body2">Cargando dashboard...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error" sx={{ mb: 1 }}>
          {error}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Intenta recargar o volver a iniciar sesión.
        </Typography>
      </Box>
    );
  }

  /* ========= ALERTAS ========= */
  const {
    totales = {},
    por_tipo = [],
    por_nivel_riesgo = [],
    por_fuente = [],
    por_zona_alertas = [],
  } = alertasStats || {};

  const totalAlertas = totales.total ?? 0;
  const pendientes = totales.pendientes ?? 0;
  const validadas = totales.validadas ?? 0;
  const descartadas = totales.descartadas ?? 0;

  const pct = (v, total) => (total > 0 ? Math.round((v / total) * 100) : 0);

  const pctValidadas = pct(validadas, totalAlertas);
  const pctPendientes = pct(pendientes, totalAlertas);
  const pctDescartadas = pct(descartadas, totalAlertas);

  const dataPorTipo = Array.isArray(por_tipo) ? por_tipo : [];
  const dataPorRiesgo = Array.isArray(por_nivel_riesgo)
    ? por_nivel_riesgo.map((i) => ({
        ...i,
        nivel_riesgo: i.nivel_riesgo || "SIN_NIVEL",
      }))
    : [];

  const dataPorFuente = Array.isArray(por_fuente)
    ? por_fuente.map((i) => ({
        ...i,
        fuente: i.fuente || i.tipo_origen || "OTRO",
      }))
    : [];

  const alertasIA = dataPorFuente.find((f) => f.fuente === "IA")?.total ?? 0;
  const alertasCiudadano =
    dataPorFuente.find((f) => f.fuente === "CIUDADANO")?.total ?? 0;

  const tipoTop =
    dataPorTipo.length > 0
      ? dataPorTipo.reduce((max, item) =>
          item.total > max.total ? item : max
        )
      : null;

  const riesgoTop =
    dataPorRiesgo.length > 0
      ? dataPorRiesgo.reduce((max, item) =>
          item.total > max.total ? item : max
        )
      : null;

  /* ========= USUARIOS ========= */
  const totalUsuarios = usuariosStats?.total ?? 0;
  const activosUsuarios = usuariosStats?.activos ?? 0;
  const inactivosUsuarios = usuariosStats?.inactivos ?? 0;
  const porRolUsuarios = usuariosStats?.por_rol ?? [];

  const totalSupervisores =
    porRolUsuarios.find((r) => r.rol === "SUPERVISOR")?.total ?? 0;
  const totalCiudadanos =
    porRolUsuarios.find((r) => r.rol === "CIUDADANO")?.total ?? 0;

  const dataUsuariosRol = [
    { nombre: "Supervisores", total: totalSupervisores },
    { nombre: "Ciudadanos", total: totalCiudadanos },
  ];

  /* ========= CÁMARAS ========= */
  const totalCamaras = camarasStats?.total ?? 0;
  const camActivas = camarasStats?.activas ?? 0;
  const camInactivas = camarasStats?.inactivas ?? 0;

  const dataCamarasEstado = [
    { estado: "Activas", total: camActivas },
    { estado: "Inactivas", total: camInactivas },
  ];

  /* ========= REPORTES ========= */
  const totalReportes = reportesStats?.total ?? 0;
  const reportes30 = reportesStats?.ultimos_30_dias ?? 0;
  const porImpacto = reportesStats?.por_impacto ?? [];

  /* ========= HEATMAP ========= */
  const heatmapData =
    (Array.isArray(por_zona_alertas) && por_zona_alertas.length > 0
      ? por_zona_alertas
      : camarasStats?.por_zona) || [];

  const maxHeat = heatmapData.reduce(
    (max, item) => (item.total > max ? item.total : max),
    0
  );

  const tasaValidacion = pctValidadas;

  /* ========= IA: STATS RESUMEN ========= */
  const iaTotales = iaStats?.totales || {};
  const iaTasas = iaStats?.tasas || {};
  const iaPorTipo = iaStats?.por_tipo || [];
  const iaTopCamaras = iaStats?.top_camaras_fp || [];

  const iaTotal = iaTotales.total_ia ?? 0;
  const iaValidas = iaTotales.total_ia_validas ?? 0;
  const iaDescartadas = iaTotales.total_ia_descartadas ?? 0;
  const iaPrecisionPct = Math.round((iaTasas.precision_global || 0) * 100);
  const iaFpRatePct = Math.round((iaTasas.false_positive_rate || 0) * 100);
  const iaCoveragePct = Math.round((iaTasas.cobertura_feedback || 0) * 100);

  const iaTimelineData = Array.isArray(iaTimeline)
    ? iaTimeline.map((r) => ({
        fecha: r.fecha,
        total: r.total,
      }))
    : [];

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* Fecha/hora de última actualización */}
      <Stack>
        <Stack spacing={0.5} alignItems={{ xs: "flex-start", md: "flex-end" }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2" color="text.secondary">
              {lastUpdate
                ? `Última actualización: ${lastUpdate.toLocaleString()}`
                : "Sincronizando datos..."}
            </Typography>
          </Stack>
        </Stack>
      </Stack>

      {/* FILA 1: KPIs PRINCIPALES */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            icon={<NotificationsActiveIcon />}
            title="Alertas"
            value={totalAlertas}
            subtitle={`${pctValidadas}% validadas · ${pctPendientes}% pendientes`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            icon={<GroupIcon />}
            title="Usuarios"
            value={totalUsuarios}
            subtitle={`${activosUsuarios} activos · ${inactivosUsuarios} inactivos`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            icon={<VideocamIcon />}
            title="Cámaras"
            value={totalCamaras}
            subtitle={`${camActivas} activas · ${camInactivas} inactivas`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            icon={<DescriptionIcon />}
            title="Reportes"
            value={totalReportes}
            subtitle={`${reportes30} en últimos 30 días`}
          />
        </Grid>
      </Grid>

      {/* FILA 1.5: MÉTRICAS RÁPIDAS */}
      <Paper
        sx={{
          p: 1.8,
          borderRadius: 3,
          boxShadow: "0 10px 25px rgba(15,23,42,0.06)",
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1.2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <TrendingUpIcon fontSize="small" color="primary" />
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Métricas rápidas
            </Typography>
          </Stack>
          <Stack direction="row" flexWrap="wrap" gap={1}>
            <Chip
              size="small"
              label={`Tasa de validación: ${tasaValidacion}%`}
              variant="outlined"
            />
            <Chip
              size="small"
              label={`Alertas IA: ${alertasIA}`}
              variant="outlined"
            />
            <Chip
              size="small"
              label={`Alertas ciudadano: ${alertasCiudadano}`}
              variant="outlined"
            />
            <Chip
              size="small"
              label={`Supervisores: ${totalSupervisores}`}
              variant="outlined"
            />
            <Chip
              size="small"
              label={`Ciudadanos: ${totalCiudadanos}`}
              variant="outlined"
            />
          </Stack>
        </Stack>
      </Paper>

      {/* FILA 2: ALERTAS + CÁMARAS + ORIGEN */}
      <Grid container spacing={2}>
        {/* Izquierda: Alertas por tipo + riesgo */}
        <Grid item xs={12} md={7}>
          <Paper
            sx={{
              p: 2.5,
              borderRadius: 3,
              boxShadow: "0 12px 30px rgba(15,23,42,0.1)",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 1 }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <TrendingUpIcon color="primary" fontSize="small" />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Alertas por tipo y nivel de riesgo
                </Typography>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Total: {totalAlertas}
              </Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Distribución por categoría (barras) y criticidad (pastel).
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {totalAlertas === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Aún no hay alertas registradas para mostrar gráficas.
              </Typography>
            ) : (
              <Grid container spacing={2}>
                <Grid item xs={12} md={7}>
                  <Box sx={{ width: "100%", height: 260 }}>
                    <ResponsiveContainer>
                      <BarChart data={dataPorTipo}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="tipo" />
                        <YAxis allowDecimals={false} />
                        <ChartTooltip />
                        <Bar dataKey="total" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                </Grid>
                <Grid item xs={12} md={5}>
                  <Box sx={{ width: "100%", height: 260 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={dataPorRiesgo}
                          dataKey="total"
                          nameKey="nivel_riesgo"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          label
                        >
                          {dataPorRiesgo.map((item, idx) => {
                            const key = item.nivel_riesgo?.toUpperCase();
                            const color =
                              RIESGO_COLORS[key] || RIESGO_COLORS.DEFAULT;
                            return <Cell key={idx} fill={color} />;
                          })}
                        </Pie>
                        <ChartTooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                </Grid>
              </Grid>
            )}
          </Paper>
        </Grid>

        {/* Derecha: cámaras + origen */}
        <Grid item xs={12} md={5}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Paper
                sx={{
                  p: 2,
                  borderRadius: 3,
                  boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 1 }}
                >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <VideocamIcon fontSize="small" color="primary" />
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 600 }}
                    >
                      Disponibilidad de cámaras
                    </Typography>
                  </Stack>
                  <Typography variant="caption" color="text.secondary">
                    Total: {totalCamaras}
                  </Typography>
                </Stack>
                {totalCamaras === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No hay cámaras registradas.
                  </Typography>
                ) : (
                  <>
                    <Box sx={{ width: "100%", height: 200, mb: 1.5 }}>
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie
                            data={dataCamarasEstado}
                            dataKey="total"
                            nameKey="estado"
                            cx="50%"
                            cy="50%"
                            outerRadius={70}
                            label
                          >
                            {dataCamarasEstado.map((item, idx) => (
                              <Cell
                                key={idx}
                                fill={
                                  item.estado === "Activas"
                                    ? "#22c55e"
                                    : "#f97316"
                                }
                              />
                            ))}
                          </Pie>
                          <ChartTooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </Box>
                    <Typography variant="body2">
                      Activas:{" "}
                      <strong>
                        {camActivas} ({pct(camActivas, totalCamaras)}%)
                      </strong>
                    </Typography>
                    <Typography variant="body2">
                      Inactivas:{" "}
                      <strong>
                        {camInactivas} ({pct(camInactivas, totalCamaras)}%)
                      </strong>
                    </Typography>
                  </>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <Paper
                sx={{
                  p: 2,
                  borderRadius: 3,
                  boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 1 }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Alertas por origen
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    IA · Ciudadano · Supervisor
                  </Typography>
                </Stack>
                {dataPorFuente.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No hay datos de origen de alertas.
                  </Typography>
                ) : (
                  <Box sx={{ width: "100%", height: 180 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={dataPorFuente}
                          dataKey="total"
                          nameKey="fuente"
                          cx="50%"
                          cy="50%"
                          outerRadius={70}
                          label
                        >
                          {dataPorFuente.map((item, idx) => {
                            const key = item.fuente?.toUpperCase();
                            const color =
                              ORIGEN_COLORS[key] || ORIGEN_COLORS.DEFAULT;
                            return <Cell key={idx} fill={color} />;
                          })}
                        </Pie>
                        <ChartTooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                )}
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      {/* FILA 3: HEATMAP + USUARIOS/REPORTES */}
      <Grid container spacing={2}>
        {/* Heatmap zonas */}
        <Grid item xs={12} md={7}>
          <Paper
            sx={{
              p: 2.5,
              borderRadius: 3,
              boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ mb: 1 }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <LocationOnIcon fontSize="small" color="error" />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Mapa de calor por zona
                </Typography>
              </Stack>
            </Stack>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2 }}
            >
              Intensidad basada en la cantidad de alertas asociadas a cada
              zona/cámara.
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {heatmapData.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No hay datos de zonas suficientes para construir el mapa de
                calor.
              </Typography>
            ) : (
              <Stack spacing={1}>
                {heatmapData.map((item) => (
                  <HeatmapRow
                    key={item.zona || item.ubicacion}
                    label={item.zona || item.ubicacion || "SIN_ZONA"}
                    value={item.total}
                    max={maxHeat}
                  />
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>

        {/* Usuarios vs ciudadanos + reportes impacto */}
        <Grid item xs={12} md={5}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Paper
                sx={{
                  p: 2,
                  borderRadius: 3,
                  boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600, mb: 1 }}
                >
                  Supervisores vs ciudadanos
                </Typography>
                {totalSupervisores + totalCiudadanos === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    Sin datos de roles.
                  </Typography>
                ) : (
                  <Box sx={{ width: "100%", height: 160 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={dataUsuariosRol}
                          dataKey="total"
                          nameKey="nombre"
                          cx="50%"
                          cy="50%"
                          outerRadius={65}
                          label
                        >
                          <Cell fill="#6366f1" />
                          <Cell fill="#22c55e" />
                        </Pie>
                        <ChartTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <Paper
                sx={{
                  p: 2,
                  borderRadius: 3,
                  boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600, mb: 1 }}
                >
                  Reportes por impacto
                </Typography>
                {!porImpacto || porImpacto.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No hay datos de impacto de reportes.
                  </Typography>
                ) : (
                  <Box sx={{ width: "100%", height: 160 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={porImpacto}
                          dataKey="total"
                          nameKey="impacto"
                          cx="50%"
                          cy="50%"
                          outerRadius={65}
                          label
                        >
                          {porImpacto.map((_, idx) => (
                            <Cell
                              key={idx}
                              fill={
                                idx === 0
                                  ? "#22c55e"
                                  : idx === 1
                                  ? "#f97316"
                                  : "#ef4444"
                              }
                            />
                          ))}
                        </Pie>
                        <ChartTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                )}
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      {/* FILA IA: rendimiento del módulo de IA */}
      <Paper
        sx={{
          p: 2.5,
          borderRadius: 3,
          boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
        }}
      >
        <Grid container spacing={3}>
          <Grid item xs={12} md={7}>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              sx={{ mb: 1 }}
            >
              <SmartToyIcon fontSize="small" color="primary" />
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Desempeño de la IA (últimos días)
              </Typography>
            </Stack>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2 }}
            >
              Volumen de alertas generadas por el módulo de IA por día.
            </Typography>

            {iaTimelineData.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Aún no hay suficientes alertas IA para mostrar el timeline.
              </Typography>
            ) : (
              <Box sx={{ width: "100%", height: 240 }}>
                <ResponsiveContainer>
                  <LineChart data={iaTimelineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="fecha" />
                    <YAxis allowDecimals={false} />
                    <ChartTooltip />
                    <Line
                      type="monotone"
                      dataKey="total"
                      stroke="#6366f1"
                      strokeWidth={2}
                      dot
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            )}
          </Grid>

          <Grid item xs={12} md={5}>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              sx={{ mb: 1 }}
            >
              <InsightsIcon fontSize="small" color="secondary" />
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Calidad de detecciones IA
              </Typography>
            </Stack>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2 }}
            >
              Métricas basadas en validaciones de supervisores sobre las
              alertas generadas por la IA.
            </Typography>

            <Stack spacing={1.2} sx={{ mb: 2 }}>
              <Chip
                size="small"
                variant="outlined"
                label={`Alertas IA totales: ${iaTotal}`}
              />
              <Chip
                size="small"
                variant="outlined"
                label={`Válidas: ${iaValidas} · Desc. por supervisor: ${iaDescartadas}`}
              />
              <Chip
                size="small"
                variant="outlined"
                label={`Precisión aprox. IA: ${iaPrecisionPct}%`}
              />
              <Chip
                size="small"
                variant="outlined"
                label={`Falsos positivos (tasa): ${iaFpRatePct}%`}
              />
              <Chip
                size="small"
                variant="outlined"
                label={`Cobertura feedback: ${iaCoveragePct}% de alertas IA tienen feedback`}
              />
            </Stack>

            {iaPorTipo && iaPorTipo.length > 0 && (
              <>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600, mb: 1 }}
                >
                  Alertas IA por tipo
                </Typography>
                <Box sx={{ width: "100%", height: 180, mb: 2 }}>
                  <ResponsiveContainer>
                    <BarChart data={iaPorTipo}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="tipo" />
                      <YAxis allowDecimals={false} />
                      <ChartTooltip />
                      <Bar dataKey="total" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </>
            )}

            {iaTopCamaras && iaTopCamaras.length > 0 && (
              <>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600, mb: 1 }}
                >
                  Cámaras con más falsos positivos IA
                </Typography>
                <Stack spacing={0.5}>
                  {iaTopCamaras.map((c) => (
                    <Typography
                      key={c.camara_id}
                      variant="body2"
                      color="text.secondary"
                    >
                      •{" "}
                      <strong>
                        {c.nombre} ({c.ubicacion || "sin ubicación"})
                      </strong>{" "}
                      – {c.false_positives} falsos positivos
                    </Typography>
                  ))}
                </Stack>
              </>
            )}
          </Grid>
        </Grid>
      </Paper>

      {/* FILA 4: DESEMPEÑO GENERAL + INSIGHTS */}
      <Paper
        sx={{
          p: 2.5,
          borderRadius: 3,
          boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
        }}
      >
        <Grid container spacing={3}>
          <Grid item xs={12} md={7}>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              sx={{ mb: 1 }}
            >
              <TrendingUpIcon fontSize="small" color="primary" />
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Indicadores de desempeño de alertas
              </Typography>
            </Stack>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2 }}
            >
              Porcentaje calculado sobre el total de alertas registradas.
            </Typography>

            <ProgressMetric
              label="Alertas validadas"
              value={pctValidadas}
              color="success"
            />
            <ProgressMetric
              label="Alertas pendientes"
              value={pctPendientes}
              color="warning"
            />
            <ProgressMetric
              label="Alertas descartadas"
              value={pctDescartadas}
              color="secondary"
            />
          </Grid>

          <Grid item xs={12} md={5}>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              sx={{ mb: 1 }}
            >
              <InsightsIcon fontSize="small" color="secondary" />
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Insights rápidos
              </Typography>
            </Stack>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2 }}
            >
              Resumen basado en los patrones de alertas y reportes observados.
            </Typography>

            <Stack direction="row" flexWrap="wrap" gap={1.2}>
              <Chip
                icon={<WarningAmberIcon />}
                size="small"
                variant="outlined"
                label={
                  tipoTop
                    ? `Tipo más frecuente: ${tipoTop.tipo} (${tipoTop.total})`
                    : "Sin datos suficientes por tipo"
                }
              />
              <Chip
                size="small"
                variant="outlined"
                label={
                  riesgoTop
                    ? `Riesgo predominante: ${riesgoTop.nivel_riesgo} (${riesgoTop.total})`
                    : "Sin datos suficientes por riesgo"
                }
              />
              <Chip
                size="small"
                variant="outlined"
                label={`Tasa de validación: ${pctValidadas}%`}
              />
              <Chip
                size="small"
                variant="outlined"
                label={`Pendientes: ${pctPendientes}% del total`}
              />
            </Stack>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

/* ========= COMPONENTES AUX ========= */

const SummaryCard = ({ icon, title, value, subtitle }) => (
  <Paper
    sx={{
      p: 2,
      borderRadius: 3,
      boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
    }}
  >
    <Stack direction="row" spacing={1.5} alignItems="center">
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          bgcolor: "action.hover",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}
        >
          {title}
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          {value}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {subtitle}
        </Typography>
      </Box>
    </Stack>
  </Paper>
);

const ProgressMetric = ({ label, value, color = "primary" }) => (
  <Box sx={{ mb: 1.8 }}>
    <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
      <Typography variant="body2">{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {value}%
      </Typography>
    </Stack>
    <LinearProgress
      variant="determinate"
      value={value}
      color={color}
      sx={{ height: 7, borderRadius: 999 }}
    />
  </Box>
);

const HeatmapRow = ({ label, value, max }) => {
  const ratio = max > 0 ? value / max : 0;
  const alpha = 0.15 + ratio * 0.7;
  const background = `rgba(239,68,68,${alpha})`;

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 0.4 }}
      >
        <Typography variant="body2">{label}</Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {value}
        </Typography>
      </Stack>
      <Box
        sx={{
          width: "100%",
          height: 18,
          borderRadius: 999,
          background,
        }}
      />
    </Box>
  );
};

export default Dashboard;
