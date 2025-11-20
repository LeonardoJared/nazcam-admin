import { useEffect, useMemo, useState } from "react";
import { getReportes, getReporteById } from "../api/reportesApi";

import {
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  Paper,
  Tooltip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from "@mui/material";

import FilterListIcon from "@mui/icons-material/FilterList";
import SearchIcon from "@mui/icons-material/Search";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import VisibilityIcon from "@mui/icons-material/Visibility";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// helper para normalizar texto
const normalizar = (str) =>
  (str || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

// opciones de rango de fechas (filtro local, no toca backend)
const RANGOS_FECHA = [
  { value: "TODOS", label: "Todos" },
  { value: "7D", label: "Últimos 7 días" },
  { value: "30D", label: "Últimos 30 días" },
];

const Reportes = () => {
  const [reportes, setReportes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // filtros
  const [rangoFecha, setRangoFecha] = useState("TODOS");
  const [busquedaSupervisor, setBusquedaSupervisor] = useState("");
  const [busquedaTitulo, setBusquedaTitulo] = useState("");

  // paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // detalle
  const [reporteSeleccionado, setReporteSeleccionado] = useState(null);
  const [openDetalle, setOpenDetalle] = useState(false);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);

  // cargar datos
  const cargarReportes = async () => {
    try {
      setCargando(true);
      const data = await getReportes();
      setReportes(data || []);
    } catch (err) {
      console.error("Error al cargar reportes", err);
      setError("No se pudo cargar la lista de reportes.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarReportes();
  }, []);

  // cambio filtros
  const handleChangeRangoFecha = (e) => {
    setRangoFecha(e.target.value);
    setPage(0);
  };

  const handleChangeBusquedaSupervisor = (e) => {
    setBusquedaSupervisor(e.target.value);
    setPage(0);
  };

  const handleChangeBusquedaTitulo = (e) => {
    setBusquedaTitulo(e.target.value);
    setPage(0);
  };

  const limpiarFiltros = () => {
    setRangoFecha("TODOS");
    setBusquedaSupervisor("");
    setBusquedaTitulo("");
    setPage(0);
  };

  // filtrar en memoria
  const reportesFiltrados = useMemo(() => {
    const now = new Date();
    const filtroSupervisor = normalizar(busquedaSupervisor);
    const filtroTitulo = normalizar(busquedaTitulo);

    return reportes.filter((r) => {
      // filtro por rango de fechas
      let pasaFecha = true;
      if (rangoFecha !== "TODOS" && r.fecha_creacion) {
        const fecha = new Date(r.fecha_creacion);
        if (Number.isFinite(fecha.getTime())) {
          const diffMs = now.getTime() - fecha.getTime();
          const diffDias = diffMs / (1000 * 60 * 60 * 24);

          if (rangoFecha === "7D" && diffDias > 7) pasaFecha = false;
          if (rangoFecha === "30D" && diffDias > 30) pasaFecha = false;
        }
      }

      // filtro por supervisor
      const nombreSup = normalizar(
        r.supervisor
          ? `${r.supervisor.nombres} ${r.supervisor.apellidos}`
          : ""
      );
      const pasaSupervisor = nombreSup.includes(filtroSupervisor);

      // filtro por título de reporte
      const tituloNorm = normalizar(r.titulo || "");
      const pasaTitulo = tituloNorm.includes(filtroTitulo);

      return pasaFecha && pasaSupervisor && pasaTitulo;
    });
  }, [reportes, rangoFecha, busquedaSupervisor, busquedaTitulo]);

  // paginación
  const handleChangePage = (_, newPage) => setPage(newPage);

  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const reportesPagina = useMemo(() => {
    const start = page * rowsPerPage;
    return reportesFiltrados.slice(start, start + rowsPerPage);
  }, [reportesFiltrados, page, rowsPerPage]);

  const formatFecha = (iso) =>
    iso
      ? new Date(iso).toLocaleString(undefined, {
          dateStyle: "short",
          timeStyle: "short",
        })
      : "-";

  // exportar PDF (listado general)
  const exportarPdf = () => {
    try {
      const doc = new jsPDF();
      doc.setFontSize(14);
      doc.text("Reporte de Alertas Validadas - NazCam", 14, 18);

      const body = reportesFiltrados.map((r) => [
        r.titulo || "",
        r.supervisor
          ? `${r.supervisor.nombres} ${r.supervisor.apellidos}`
          : "",
        r.total_alertas ?? 0,
        r.total_validadas ?? 0,
        r.total_descartadas ?? 0,
        formatFecha(r.fecha_creacion),
      ]);

      autoTable(doc, {
        startY: 24,
        head: [
          [
            "Título",
            "Supervisor",
            "Total alertas",
            "Validadas",
            "Descartadas",
            "Fecha creación",
          ],
        ],
        body,
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [25, 118, 210] },
      });

      doc.save("reportes_alertas_nazcam.pdf");
    } catch (err) {
      console.error("Error al exportar PDF:", err);
      alert("No se pudo generar el PDF. Revisa la consola para más detalles.");
    }
  };

  // 🔹 DETALLE POR ID
  const abrirDetalle = async (reporteRow) => {
    setOpenDetalle(true);
    setCargandoDetalle(true);
    setReporteSeleccionado(null);

    try {
      // Llamada al backend por ID
      const detalle = await getReporteById(reporteRow.id);
      setReporteSeleccionado(detalle);
    } catch (err) {
      console.error("Error al cargar detalle del reporte:", err);
      alert("No se pudo cargar el detalle del reporte.");
      setOpenDetalle(false);
    } finally {
      setCargandoDetalle(false);
    }
  };

  const cerrarDetalle = () => {
    setOpenDetalle(false);
    setReporteSeleccionado(null);
  };

  // 🔹 PDF individual del reporte seleccionado
  const exportarPdfReporte = () => {
    if (!reporteSeleccionado) return;

    try {
      const doc = new jsPDF();

      // Título / encabezado
      doc.setFontSize(16);
      doc.text("Reporte de alertas - NazCam", 14, 18);

      doc.setFontSize(11);
      doc.text(`Título: ${reporteSeleccionado.titulo || "-"}`, 14, 30);

      const supervisorTexto = reporteSeleccionado.supervisor
        ? `${reporteSeleccionado.supervisor.nombres} ${reporteSeleccionado.supervisor.apellidos}`
        : "-";
      doc.text(`Supervisor: ${supervisorTexto}`, 14, 38);

      doc.text(
        `Fecha de creación: ${formatFecha(
          reporteSeleccionado.fecha_creacion
        )}`,
        14,
        46
      );

      const total = reporteSeleccionado.total_alertas ?? 0;
      const validadas = reporteSeleccionado.total_validadas ?? 0;
      const descartadas = reporteSeleccionado.total_descartadas ?? 0;

      doc.text("Resumen de alertas:", 14, 58);

      autoTable(doc, {
        startY: 62,
        head: [["Total", "Validadas", "Descartadas"]],
        body: [[total, validadas, descartadas]],
        styles: { fontSize: 10, cellPadding: 3 },
        headStyles: { fillColor: [25, 118, 210] },
      });

      // Si después el endpoint trae más detalle (lista de alertas, etc),
      // aquí puedes agregar otra tabla usando autoTable.

      const nombreArchivo =
        (reporteSeleccionado.titulo || "reporte_nazcam")
          .toString()
          .substring(0, 40)
          .replace(/[^\w\d-]+/g, "_") + ".pdf";

      doc.save(nombreArchivo);
    } catch (err) {
      console.error("Error al exportar PDF individual:", err);
      alert("No se pudo generar el PDF del reporte.");
    }
  };

  // render
  if (cargando) return <Typography sx={{ p: 2 }}>Cargando reportes.</Typography>;
  if (error)
    return (
      <Typography sx={{ p: 2 }} color="error">
        {error}
      </Typography>
    );

  return (
    <Box>
      {/* Filtros + acciones */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "stretch", lg: "center" }}
        >
          {/* Filtros */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", md: "center" }}
            flex={1}
          >
            <FormControl sx={{ minWidth: 160 }} size="small">
              <InputLabel>Rango de fecha</InputLabel>
              <Select
                label="Rango de fecha"
                value={rangoFecha}
                onChange={handleChangeRangoFecha}
                startAdornment={<FilterListIcon sx={{ mr: 1 }} />}
              >
                {RANGOS_FECHA.map((r) => (
                  <MenuItem key={r.value} value={r.value}>
                    {r.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              size="small"
              label="Supervisor (nombres o apellidos)"
              value={busquedaSupervisor}
              onChange={handleChangeBusquedaSupervisor}
              InputProps={{
                startAdornment: (
                  <SearchIcon sx={{ mr: 1, color: "action.active" }} />
                ),
              }}
              sx={{ flex: 1, maxWidth: 280 }}
            />

            <TextField
              size="small"
              label="Título del reporte"
              value={busquedaTitulo}
              onChange={handleChangeBusquedaTitulo}
              InputProps={{
                startAdornment: (
                  <SearchIcon sx={{ mr: 1, color: "action.active" }} />
                ),
              }}
              sx={{ flex: 1, maxWidth: 280 }}
            />

            <Button variant="outlined" onClick={limpiarFiltros}>
              Limpiar
            </Button>
          </Stack>

          {/* Acciones / resumen */}
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            justifyContent="flex-end"
            flexShrink={0}
            mt={{ xs: 2, lg: 0 }}
          >
            <Typography variant="body2">
              Total reportes: <strong>{reportesFiltrados.length}</strong>
            </Typography>

            <Button
              variant="outlined"
              startIcon={<PictureAsPdfIcon />}
              onClick={exportarPdf}
            >
              PDF listado
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* Tabla de reportes */}
      <TableContainer component={Paper}>
        <Table
          size="small"
          sx={{
            "& thead th": { fontWeight: "bold", textAlign: "center" },
            "& tbody td": { textAlign: "center" },
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell>Título</TableCell>
              <TableCell>Supervisor</TableCell>
              <TableCell>Total alertas</TableCell>
              <TableCell>Validadas</TableCell>
              <TableCell>Descartadas</TableCell>
              <TableCell>Fecha creación</TableCell>
              <TableCell align="center">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {reportesPagina.map((r) => {
              const total = r.total_alertas ?? 0;
              const validadas = r.total_validadas ?? 0;
              const descartadas = r.total_descartadas ?? 0;

              return (
                <TableRow key={r.id} hover>
                  <TableCell>{r.titulo}</TableCell>
                  <TableCell>
                    {r.supervisor
                      ? `${r.supervisor.nombres} ${r.supervisor.apellidos}`
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={total}
                      size="small"
                      color="warning"
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={validadas}
                      size="small"
                      color="success"
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={descartadas}
                      size="small"
                      color="error"
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell>{formatFecha(r.fecha_creacion)}</TableCell>
                  <TableCell align="center" sx={{ minWidth: 80 }}>
                    <Tooltip title="Ver detalle">
                      <IconButton size="small" onClick={() => abrirDetalle(r)}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}

            {reportesPagina.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No se encontraron reportes con los filtros actuales.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <Box sx={{ display: "flex", justifyContent: "center", p: 1 }}>
          <TablePagination
            component="div"
            count={reportesFiltrados.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Filas por página"
          />
        </Box>
      </TableContainer>

      {/* Dialog de detalle */}
      <Dialog
        open={openDetalle}
        onClose={cerrarDetalle}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Detalle del reporte</DialogTitle>
        <DialogContent dividers>
          {cargandoDetalle && (
            <Box
              sx={{
                py: 3,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <CircularProgress size={24} />
              <Typography sx={{ ml: 2 }} variant="body2">
                Cargando detalle...
              </Typography>
            </Box>
          )}

          {!cargandoDetalle && reporteSeleccionado && (
            <Box sx={{ display: "grid", rowGap: 1.5 }}>
              <Typography variant="subtitle2">Título</Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                {reporteSeleccionado.titulo || "-"}
              </Typography>

              <Typography variant="subtitle2">Supervisor</Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                {reporteSeleccionado.supervisor
                  ? `${reporteSeleccionado.supervisor.nombres} ${reporteSeleccionado.supervisor.apellidos}`
                  : "-"}
              </Typography>

              <Typography variant="subtitle2">Alertas</Typography>
              <Stack direction="row" spacing={2} sx={{ mb: 1 }}>
                <Chip
                  label={`Total: ${reporteSeleccionado.total_alertas ?? 0}`}
                  size="small" color="warning"
                />
                <Chip
                  label={`Validadas: ${
                    reporteSeleccionado.total_validadas ?? 0
                  }`}
                  size="small"
                  color="success"
                />
                <Chip
                  label={`Descartadas: ${
                    reporteSeleccionado.total_descartadas ?? 0
                  }`}
                  size="small"
                  color="error"
                />
              </Stack>

              <Typography variant="subtitle2">Fecha creación</Typography>
              <Typography variant="body2">
                {formatFecha(reporteSeleccionado.fecha_creacion)}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={cerrarDetalle}>Cerrar</Button>
          <Button
            variant="contained"
            startIcon={<PictureAsPdfIcon />}
            onClick={exportarPdfReporte}
            disabled={!reporteSeleccionado || cargandoDetalle}
          >
            PDF del reporte
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Reportes;
