import { useEffect, useMemo, useState } from "react";
import {
  getCamaras,
  createCamara,
  updateCamara,
  deleteCamara,
} from "../api/camarasApi";

import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
  IconButton,
  Tooltip,
} from "@mui/material";

import FilterListIcon from "@mui/icons-material/FilterList";
import SearchIcon from "@mui/icons-material/Search";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import ConfirmDialog from "../components/ConfirmDialog";

const Camaras = () => {
  const [camaras, setCamaras] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [estadoFiltro, setEstadoFiltro] = useState("TODAS");
  const [busqueda, setBusqueda] = useState("");

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Dialog crear/editar
  const [openDialog, setOpenDialog] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({
    nombre: "",
    ubicacion: "",
    url_stream: "",
  });

  // Confirm dialogs
  const [openConfirmGuardar, setOpenConfirmGuardar] = useState(false);
  const [openConfirmEliminar, setOpenConfirmEliminar] = useState(false);
  const [camaraSeleccionada, setCamaraSeleccionada] = useState(null);

  const cargarCamaras = async () => {
    try {
      const data = await getCamaras();
      setCamaras(data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("No se pudo cargar la lista de cámaras.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    setCargando(true);
    cargarCamaras();

    const intervalId = setInterval(() => {
      cargarCamaras();
    }, 10000);

    return () => clearInterval(intervalId);
  }, []);

  const handleChangeFiltroEstado = (e) => {
    setEstadoFiltro(e.target.value);
    setPage(0);
  };

  const handleChangeBusqueda = (e) => {
    setBusqueda(e.target.value);
    setPage(0);
  };

  const limpiarFiltros = () => {
    setEstadoFiltro("TODAS");
    setBusqueda("");
    setPage(0);
  };

  const normalizar = (str) =>
    (str || "")
      .toString()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  // Filtrado
  const camarasFiltradas = useMemo(() => {
    return camaras.filter((c) => {
      const coincideEstado =
        estadoFiltro === "TODAS" ? true : c.estado === estadoFiltro;
      const texto = normalizar(`${c.nombre} ${c.ubicacion}`);
      const termino = normalizar(busqueda);
      const coincideBusqueda = texto.includes(termino);
      return coincideEstado && coincideBusqueda;
    });
  }, [camaras, estadoFiltro, busqueda]);

  const handleChangePage = (_, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  // --------- CRUD ---------
  const abrirCrear = () => {
    setEditando(null);
    setForm({
      nombre: "",
      ubicacion: "",
      url_stream: "",
    });
    setOpenDialog(true);
  };

  const abrirEditar = (camara) => {
    setEditando(camara);
    setForm({
      nombre: camara.nombre || "",
      ubicacion: camara.ubicacion || "",
      url_stream: camara.url_stream || "",
    });
    setOpenDialog(true);
  };

  const cerrarDialog = () => setOpenDialog(false);

  const handleChangeForm = (campo) => (e) =>
    setForm((prev) => ({ ...prev, [campo]: e.target.value }));

  // Lógica de guardado (se lanza desde ConfirmDialog)
  const guardarCamara = async () => {
    if (!form.nombre || !form.ubicacion || !form.url_stream) {
      alert("Completa nombre, ubicación y URL.");
      return;
    }
    try {
      if (editando) {
        await updateCamara(editando.id, {
          nombre: form.nombre,
          ubicacion: form.ubicacion,
          url_stream: form.url_stream,
        });
      } else {
        // aquí NO mandamos estado; el backend la pone INACTIVA
        await createCamara({
          nombre: form.nombre,
          ubicacion: form.ubicacion,
          url_stream: form.url_stream,
        });
      }
      cerrarDialog();
      await cargarCamaras();
    } catch (err) {
      console.error(err);
      alert("Ocurrió un error al guardar la cámara.");
    } finally {
      setOpenConfirmGuardar(false);
    }
  };

  // Eliminación
  const eliminarCamara = async (camara) => {
    try {
      await deleteCamara(camara.id);
      await cargarCamaras();
    } catch (err) {
      console.error(err);
      alert("No se pudo eliminar la cámara.");
    } finally {
      setOpenConfirmEliminar(false);
      setCamaraSeleccionada(null);
    }
  };

  const manejarClickEliminar = (camara) => {
    setCamaraSeleccionada(camara);
    setOpenConfirmEliminar(true);
  };

  // PDF
  const exportarPdf = () => {
    try {
      const doc = new jsPDF();

      doc.setFontSize(14);
      doc.text("Reporte de Cámaras - NazCam", 14, 18);

      const body = camarasFiltradas.map((c) => [
        c.nombre,
        c.ubicacion,
        c.url_stream,
        c.estado,
      ]);

      autoTable(doc, {
        startY: 24,
        head: [["Nombre", "Ubicación", "URL", "Estado"]],
        body,
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [25, 118, 210] },
      });

      doc.save("camaras_nazcam.pdf");
    } catch (e) {
      console.error("Error al exportar PDF:", e);
      alert("No se pudo generar el PDF.");
    }
  };

  // Paginado
  const camarasPagina = useMemo(() => {
    const start = page * rowsPerPage;
    return camarasFiltradas.slice(start, start + rowsPerPage);
  }, [camarasFiltradas, page, rowsPerPage]);

  if (cargando) return <Typography>Cargando cámaras...</Typography>;
  if (error) return <Typography color="error">{error}</Typography>;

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
            <FormControl sx={{ minWidth: 180 }} size="small">
              <InputLabel>Estado</InputLabel>
              <Select
                label="Estado"
                value={estadoFiltro}
                onChange={handleChangeFiltroEstado}
                startAdornment={<FilterListIcon sx={{ mr: 1 }} />}
              >
                <MenuItem value="TODAS">Todas</MenuItem>
                <MenuItem value="ACTIVA">Activas</MenuItem>
                <MenuItem value="INACTIVA">Inactivas</MenuItem>
              </Select>
            </FormControl>

            <TextField
              size="small"
              label="Nombre o Ubicación"
              value={busqueda}
              onChange={handleChangeBusqueda}
              InputProps={{
                startAdornment: (
                  <SearchIcon sx={{ mr: 1, color: "action.active" }} />
                ),
              }}
              sx={{ flex: 1, maxWidth: 400 }}
            />

            <Button variant="outlined" onClick={limpiarFiltros}>
              Limpiar
            </Button>
          </Stack>

          {/* Acciones */}
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            justifyContent="flex-end"
            flexShrink={0}
            mt={{ xs: 2, lg: 0 }}
          >
            <Typography variant="body2">
              Total: <strong>{camarasFiltradas.length}</strong>
            </Typography>

            <Button
              variant="outlined"
              startIcon={<PictureAsPdfIcon />}
              onClick={exportarPdf}
            >
              PDF
            </Button>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={abrirCrear}
            >
              Agregar
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* Tabla */}
      <TableContainer component={Paper}>
        <Table
          size="small"
          sx={{
            "& th": { fontWeight: "bold", textAlign: "center" },
            "& td": { textAlign: "center" },
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell>Nombre</TableCell>
              <TableCell>Ubicación</TableCell>
              <TableCell>URL</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="center">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {camarasPagina.map((cam) => (
              <TableRow key={cam.id} hover>
                <TableCell>{cam.nombre}</TableCell>
                <TableCell>{cam.ubicacion}</TableCell>
                <TableCell sx={{ maxWidth: 260, wordBreak: "break-all" }}>
                  {cam.url_stream}
                </TableCell>
                <TableCell>
                  <Chip
                    label={cam.estado}
                    color={cam.estado === "ACTIVA" ? "success" : "default"}
                    size="small"
                  />
                </TableCell>
                <TableCell align="center" sx={{ minWidth: 90 }}>
                  <Stack direction="row" spacing={1} justifyContent="center">
                    <Tooltip title="Editar">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => abrirEditar(cam)}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => manejarClickEliminar(cam)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}

            {camarasPagina.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No se encontraron cámaras con los filtros actuales.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {/* Paginación */}
        <Box sx={{ display: "flex", justifyContent: "center", p: 1 }}>
          <TablePagination
            component="div"
            count={camarasFiltradas.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[10, 25, 50]}
            labelRowsPerPage="Filas por página"
          />
        </Box>
      </TableContainer>

      {/* Dialog crear/editar */}
      <Dialog open={openDialog} onClose={cerrarDialog} fullWidth maxWidth="sm">
        <DialogTitle>{editando ? "Editar cámara" : "Nueva cámara"}</DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <TextField
            fullWidth
            margin="normal"
            label="Nombre"
            value={form.nombre}
            onChange={handleChangeForm("nombre")}
          />
          <TextField
            fullWidth
            margin="normal"
            label="Ubicación"
            value={form.ubicacion}
            onChange={handleChangeForm("ubicacion")}
          />
          <TextField
            fullWidth
            margin="normal"
            label="URL stream (RTSP)"
            value={form.url_stream}
            onChange={handleChangeForm("url_stream")}
          />
          {/* 👆 ya no hay campo de estado */}
        </DialogContent>
        <DialogActions>
          <Button onClick={cerrarDialog}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={() => setOpenConfirmGuardar(true)}
          >
            Guardar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirm guardar */}
      <ConfirmDialog
        open={openConfirmGuardar}
        title={editando ? "Confirmar actualización" : "Confirmar creación"}
        content={
          editando
            ? `¿Deseas guardar los cambios de la cámara "${form.nombre}"?`
            : `¿Deseas registrar la nueva cámara "${form.nombre}"?`
        }
        confirmText="Guardar"
        cancelText="Cancelar"
        onClose={() => setOpenConfirmGuardar(false)}
        onConfirm={guardarCamara}
      />

      {/* Confirm eliminar */}
      <ConfirmDialog
        open={openConfirmEliminar}
        title="Confirmar eliminación"
        content={
          camaraSeleccionada
            ? `¿Seguro que deseas eliminar la cámara "${camaraSeleccionada.nombre}"?`
            : "¿Seguro que deseas eliminar esta cámara?"
        }
        confirmText="Eliminar"
        cancelText="Cancelar"
        onClose={() => {
          setOpenConfirmEliminar(false);
          setCamaraSeleccionada(null);
        }}
        onConfirm={() => {
          if (camaraSeleccionada) eliminarCamara(camaraSeleccionada);
        }}
      />
    </Box>
  );
};

export default Camaras;
