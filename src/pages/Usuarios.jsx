// src/pages/Usuarios.jsx
import { useEffect, useMemo, useState } from "react";
import {
  getUsuarios,
  createSupervisor,
  updateUsuario,
  deleteUsuario,
} from "../api/usuariosApi";
import { getRoles } from "../api/rolesApi";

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

// función helper fuera del componente
const normalizar = (str) =>
  (str || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // filtros
  const [rolFiltro, setRolFiltro] = useState("TODOS");
  const [estadoFiltro, setEstadoFiltro] = useState("TODOS");
  const [busqueda, setBusqueda] = useState("");

  // paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // dialog crear / editar supervisor
  const [openDialog, setOpenDialog] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({
    nombres: "",
    apellidos: "",
    correo: "",
    contrasena: "",
  });

  const [idRolSupervisor, setIdRolSupervisor] = useState(null);

  // ---------- carga de datos ----------

  const cargarUsuarios = async () => {
    try {
      const data = await getUsuarios();
      setUsuarios(data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("No se pudo cargar la lista de usuarios.");
    } finally {
      setCargando(false);
    }
  };

  const cargarRoles = async () => {
    try {
      const data = await getRoles();
      const rolSup = data.find((r) => r.nombre === "SUPERVISOR");
      if (rolSup) setIdRolSupervisor(rolSup.id);
    } catch (err) {
      console.error("Error cargando roles:", err);
    }
  };

  useEffect(() => {
    setCargando(true);
    cargarUsuarios();
    cargarRoles();

    const intervalId = setInterval(() => {
      cargarUsuarios();
    }, 10000);

    return () => clearInterval(intervalId);
  }, []);

  // ---------- filtros ----------

  const handleChangeFiltroRol = (e) => {
    setRolFiltro(e.target.value);
    setPage(0);
  };

  const handleChangeFiltroEstado = (e) => {
    setEstadoFiltro(e.target.value);
    setPage(0);
  };

  const handleChangeBusqueda = (e) => {
    setBusqueda(e.target.value);
    setPage(0);
  };

  const limpiarFiltros = () => {
    setRolFiltro("TODOS");
    setEstadoFiltro("TODOS");
    setBusqueda("");
    setPage(0);
  };

  const terminoBusqueda = normalizar(busqueda);

  const usuariosFiltrados = useMemo(() => {
    return usuarios.filter((u) => {
      const rol = u.rol?.nombre;

      // excluir admin por completo
      if (rol === "ADMIN") return false;

      const coincideRol = rolFiltro === "TODOS" ? true : rol === rolFiltro;
      const coincideEstado =
        estadoFiltro === "TODOS" ? true : u.estado === estadoFiltro;

      const texto = normalizar(`${u.nombres} ${u.apellidos} ${u.correo}`);
      const coincideTexto = texto.includes(terminoBusqueda);

      return coincideRol && coincideEstado && coincideTexto;
    });
  }, [usuarios, rolFiltro, estadoFiltro, terminoBusqueda]);

  // ---------- paginación ----------

  const handleChangePage = (_, newPage) => setPage(newPage);

  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const usuariosPagina = useMemo(() => {
    const start = page * rowsPerPage;
    return usuariosFiltrados.slice(start, start + rowsPerPage);
  }, [usuariosFiltrados, page, rowsPerPage]);

  // ---------- CRUD supervisores ----------

  const abrirCrear = () => {
    setEditando(null);
    setForm({
      nombres: "",
      apellidos: "",
      correo: "",
      contrasena: "",
    });
    setOpenDialog(true);
  };

  const abrirEditar = (usuario) => {
    setEditando(usuario);
    setForm({
      nombres: usuario.nombres || "",
      apellidos: usuario.apellidos || "",
      correo: usuario.correo || "",
      contrasena: "",
    });
    setOpenDialog(true);
  };

  const cerrarDialog = () => setOpenDialog(false);

  const handleChangeForm = (campo) => (e) =>
    setForm((prev) => ({ ...prev, [campo]: e.target.value }));

  const guardarSupervisor = async () => {
    if (!form.nombres || !form.apellidos || !form.correo) {
      alert("Completa nombres, apellidos y correo.");
      return;
    }

    try {
      if (editando) {
        // actualizar supervisor (sin tocar estado)
        const payload = {
          nombres: form.nombres,
          apellidos: form.apellidos,
          correo: form.correo,
        };
        if (form.contrasena) {
          payload.contrasena = form.contrasena;
        }
        await updateUsuario(editando.id, payload);
      } else {
        // crear SUPERVISOR
        if (!idRolSupervisor) {
          alert("No se encontró el rol SUPERVISOR en el sistema.");
          return;
        }
        if (!form.contrasena) {
          alert("La contraseña es obligatoria para crear un supervisor.");
          return;
        }

        const payload = {
          nombres: form.nombres,
          apellidos: form.apellidos,
          correo: form.correo,
          contrasena: form.contrasena,
          rol_id: idRolSupervisor,
          // 👇 no enviamos estado, será INACTIVO por defecto
        };

        await createSupervisor(payload);
      }

      cerrarDialog();
      await cargarUsuarios();
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        "Ocurrió un error al guardar el supervisor.";
      alert(msg);
    }
  };

  // ---------- eliminar ----------

  const eliminarUsuarioHandler = async (usuario) => {
    const rol = usuario.rol?.nombre;

    if (rol === "ADMIN") {
      alert("No puedes eliminar al usuario ADMIN.");
      return;
    }

    const tipoTexto =
      rol === "SUPERVISOR"
        ? "supervisor"
        : rol === "CIUDADANO"
        ? "ciudadano"
        : "usuario";

    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar al ${tipoTexto} "${usuario.nombres} ${usuario.apellidos}"?`
    );
    if (!confirmar) return;

    try {
      await deleteUsuario(usuario.id);
      await cargarUsuarios();
    } catch (err) {
      console.error(err);
      alert("No se pudo eliminar el usuario.");
    }
  };

  // ---------- PDF ----------

  const exportarPdf = () => {
    try {
      const doc = new jsPDF();
      doc.setFontSize(14);
      doc.text("Reporte de Usuarios - NazCam", 14, 18);

      const body = usuariosFiltrados.map((u) => [
        u.nombres,
        u.apellidos,
        u.correo,
        u.rol?.nombre || "",
        u.estado,
      ]);

      autoTable(doc, {
        startY: 24,
        head: [["Nombres", "Apellidos", "Correo", "Rol", "Estado"]],
        body,
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [25, 118, 210] },
      });

      doc.save("usuarios_nazcam.pdf");
    } catch (e) {
      console.error("Error al exportar PDF:", e);
      alert("No se pudo generar el PDF. Revisa la consola para más detalles.");
    }
  };

  // ---------- render ----------

  if (cargando) return <Typography>Cargando usuarios...</Typography>;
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
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", md: "center" }}
            flex={1}
          >
            {/* Filtro por Rol */}
            <FormControl sx={{ minWidth: 160 }} size="small">
              <InputLabel>Rol</InputLabel>
              <Select
                label="Rol"
                value={rolFiltro}
                onChange={handleChangeFiltroRol}
                startAdornment={<FilterListIcon sx={{ mr: 1 }} />}
              >
                <MenuItem value="TODOS">Todos</MenuItem>
                <MenuItem value="SUPERVISOR">Supervisores</MenuItem>
                <MenuItem value="CIUDADANO">Ciudadanos</MenuItem>
              </Select>
            </FormControl>

            {/* Filtro por Estado */}
            <FormControl sx={{ minWidth: 160 }} size="small">
              <InputLabel>Estado</InputLabel>
              <Select
                label="Estado"
                value={estadoFiltro}
                onChange={handleChangeFiltroEstado}
              >
                <MenuItem value="TODOS">Todos</MenuItem>
                <MenuItem value="ACTIVO">Activos</MenuItem>
                <MenuItem value="INACTIVO">Inactivos</MenuItem>
              </Select>
            </FormControl>

            {/* Búsqueda */}
            <TextField
              size="small"
              label="Nombres, Apellidos o Correo"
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

          {/* Acciones derecha */}
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            justifyContent="flex-end"
            flexShrink={0}
            mt={{ xs: 2, lg: 0 }}
          >
            <Typography variant="body2">
              Total: <strong>{usuariosFiltrados.length}</strong>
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
              Crear supervisor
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
              <TableCell>Nombres</TableCell>
              <TableCell>Apellidos</TableCell>
              <TableCell>Correo</TableCell>
              <TableCell>Rol</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="center">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {usuariosPagina.map((u) => {
              const rol = u.rol?.nombre;
              return (
                <TableRow key={u.id} hover>
                  <TableCell>{u.nombres}</TableCell>
                  <TableCell>{u.apellidos}</TableCell>
                  <TableCell>{u.correo}</TableCell>
                  <TableCell>{rol}</TableCell>
                  <TableCell>
                    <Chip
                      label={u.estado}
                      color={u.estado === "ACTIVO" ? "success" : "default"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center" sx={{ minWidth: 90 }}>
                    <Stack
                      direction="row"
                      spacing={1}
                      justifyContent="center"
                    >
                      {/* EDITAR solo supervisores */}
                      {rol === "SUPERVISOR" ? (
                        <Tooltip title="Editar supervisor">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => abrirEditar(u)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      ) : (
                        <IconButton
                          size="small"
                          sx={{ visibility: "hidden" }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      )}

                      {/* ELIMINAR supervisor o ciudadano */}
                      {rol === "SUPERVISOR" || rol === "CIUDADANO" ? (
                        <Tooltip
                          title={
                            rol === "SUPERVISOR"
                              ? "Eliminar supervisor"
                              : "Eliminar ciudadano"
                          }
                        >
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => eliminarUsuarioHandler(u)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      ) : (
                        <IconButton
                          size="small"
                          sx={{ visibility: "hidden" }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}

            {usuariosPagina.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No se encontraron usuarios con los filtros actuales.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <Box sx={{ display: "flex", justifyContent: "center", p: 1 }}>
          <TablePagination
            component="div"
            count={usuariosFiltrados.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[10, 25, 50]}
            labelRowsPerPage="Filas por página"
          />
        </Box>
      </TableContainer>

      {/* Dialog crear / editar supervisor */}
      <Dialog open={openDialog} onClose={cerrarDialog} fullWidth maxWidth="sm">
        <DialogTitle>
          {editando ? "Editar supervisor" : "Nuevo supervisor"}
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <TextField
            fullWidth
            margin="normal"
            label="Nombres"
            value={form.nombres}
            onChange={handleChangeForm("nombres")}
          />
          <TextField
            fullWidth
            margin="normal"
            label="Apellidos"
            value={form.apellidos}
            onChange={handleChangeForm("apellidos")}
          />
          <TextField
            fullWidth
            margin="normal"
            label="Correo"
            type="email"
            value={form.correo}
            onChange={handleChangeForm("correo")}
          />

          <TextField
            fullWidth
            margin="normal"
            label={editando ? "Nueva contraseña (opcional)" : "Contraseña"}
            type="password"
            value={form.contrasena}
            onChange={handleChangeForm("contrasena")}
          />

          {/* 👇 Ya NO mostramos el campo Estado */}
        </DialogContent>
        <DialogActions>
          <Button onClick={cerrarDialog}>Cancelar</Button>
          <Button variant="contained" onClick={guardarSupervisor}>
            Guardar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Usuarios;
