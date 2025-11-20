// src/pages/Ajustes.jsx
import { useEffect, useState, useContext } from "react";
import {
  Box,
  Paper,
  Stack,
  Typography,
  TextField,
  Button,
  Alert,
  Divider,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";

import { AuthContext } from "../context/AuthContext";
import { updateUsuario } from "../api/usuariosApi";
import ConfirmDialog from "../components/ConfirmDialog";

const Ajustes = () => {
  const { usuario, setUsuario } = useContext(AuthContext);

  const [form, setForm] = useState({
    nombres: "",
    apellidos: "",
    correo: "",
    contrasena_actual: "",
    contrasena: "",
    confirmarContrasena: "",
  });

  const [showNueva, setShowNueva] = useState(false);
  const [showConfirmar, setShowConfirmar] = useState(false);

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const [openConfirm, setOpenConfirm] = useState(false);

  // Cuando cambia el usuario del contexto, rellenamos el formulario
  useEffect(() => {
    if (!usuario) return;

    setForm({
      nombres: usuario.nombres || "",
      apellidos: usuario.apellidos || "",
      correo: usuario.correo || "",
      contrasena_actual: "",
      contrasena: "",
      confirmarContrasena: "",
    });
  }, [usuario]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleClear = () => {
    if (!usuario) return;
    setForm((prev) => ({
      ...prev,
      nombres: "",
      apellidos: "",
      contrasena_actual: "",
      contrasena: "",
      confirmarContrasena: "",
    }));
    setError("");
    setExito("");
  };

  // ---- VALIDACIÓN CENTRALIZADA ----
  const validarFormulario = () => {
    setError("");
    setExito("");

    if (!usuario) {
      setError("No hay sesión activa.");
      return false;
    }

    if (!form.nombres.trim() || !form.apellidos.trim() || !form.correo.trim()) {
      setError("Nombres y apellidos son obligatorios.");
      return false;
    }

    if (form.contrasena || form.confirmarContrasena) {
      if (!form.contrasena_actual) {
        setError("Debes ingresar tu contraseña actual.");
        return false;
      }

      if (form.contrasena.length < 6) {
        setError("La nueva contraseña debe tener al menos 6 caracteres.");
        return false;
      }

      if (form.contrasena !== form.confirmarContrasena) {
        setError("La confirmación de contraseña no coincide.");
        return false;
      }
    }

    return true;
  };


  const handleOpenConfirm = () => {
    const esValido = validarFormulario();
    if (!esValido) return;

    setOpenConfirm(true);
  };

  const handleSubmit = async () => {
    const esValido = validarFormulario();
    if (!esValido) {
      setOpenConfirm(false);
      return;
    }

    try {
      setCargando(true);

      const payload = {
        nombres: form.nombres.trim(),
        apellidos: form.apellidos.trim(),
        correo: form.correo.trim(),
      };

      if (form.contrasena) {
        payload.contrasena_actual = form.contrasena_actual;
        payload.contrasena = form.contrasena;
      }

      const actualizado = await updateUsuario(usuario.id, payload);

      const usuarioActualizado = {
        ...usuario,
        nombres: actualizado.nombres,
        apellidos: actualizado.apellidos,
        correo: actualizado.correo,
      };

      setUsuario(usuarioActualizado);
      sessionStorage.setItem(
        "nazcam_usuario",
        JSON.stringify(usuarioActualizado)
      );

      setExito("Tu información se actualizó correctamente.");
      setForm((prev) => ({
        ...prev,
        contrasena_actual: "",
        contrasena: "",
        confirmarContrasena: "",
      }));
    } catch (err) {
      console.error("Error actualizando perfil", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo actualizar tu información. Intentalo de nuevo."
      );
    } finally {
      setCargando(false);
      setOpenConfirm(false);
    }
  };

  const rolNombre =
    typeof usuario?.rol === "string"
      ? usuario.rol
      : usuario?.rol?.nombre || "ADMIN";

  return (
    <Box display="flex" justifyContent="center" mt={4}>
      <Box maxWidth={700} width="100%">
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Datos personales
          </Typography>

          <Stack
            spacing={2}
            component="form"
            onSubmit={(e) => {
              e.preventDefault();
              handleOpenConfirm();
            }}
          >
            

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Nombres"
                name="nombres"
                value={form.nombres}
                onChange={handleChange}
                fullWidth
              />
              <TextField
                label="Apellidos"
                name="apellidos"
                value={form.apellidos}
                onChange={handleChange}
                fullWidth
              />
            </Stack>

            <TextField
              label="Correo"
              name="correo"
              type="email"
              value={form.correo}
              fullWidth
              InputProps={{ readOnly: true }}
            />

            <TextField
              label="Rol"
              value={rolNombre}
              InputProps={{ readOnly: true }}
              fullWidth
            />

            <Divider sx={{ my: 1 }} />

            <Typography variant="subtitle2">
              Cambio de contraseña (opcional)
            </Typography>

            <TextField
              label="Contraseña actual"
              name="contrasena_actual"
              type="password"
              value={form.contrasena_actual}
              onChange={handleChange}
              fullWidth
            />

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Nueva contraseña"
                name="contrasena"
                type={showNueva ? "text" : "password"}
                value={form.contrasena}
                onChange={handleChange}
                fullWidth
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowNueva(!showNueva)}>
                        {showNueva ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Confirmar contraseña"
                name="confirmarContrasena"
                type={showConfirmar ? "text" : "password"}
                value={form.confirmarContrasena}
                onChange={handleChange}
                fullWidth
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmar(!showConfirmar)}
                      >
                        {showConfirmar ? (
                          <VisibilityOff />
                        ) : (
                          <Visibility />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Stack>
            {error && 
              <Alert severity="error">
                {error}
              </Alert>}
            {exito && (
              <Alert severity="success" sx={{ mt: 1 }}>
                {exito}
              </Alert>
            )}

            <Box display="flex" justifyContent="flex-end" mt={1} gap={2}>
              <Button variant="outlined" onClick={handleClear}>
                Limpiar
              </Button>
              <Button type="submit" variant="contained" disabled={cargando}>
                {cargando ? "Guardando..." : "Guardar cambios"}
              </Button>
            </Box>
          </Stack>
        </Paper>
      </Box>

      <ConfirmDialog
        open={openConfirm}
        title="Confirmar actualización"
        content="¿Deseas guardar los cambios realizados en tus datos personales?"
        confirmText={cargando ? "Guardando..." : "Guardar"}
        cancelText="Cancelar"
        onClose={() => !cargando && setOpenConfirm(false)}
        onConfirm={handleSubmit}
      />
    </Box>
  );
};

export default Ajustes;
