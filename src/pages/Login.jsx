import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginAdmin } from "../api/authApi";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Paper,
  Alert,
  IconButton,
} from "@mui/material";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import logo from "../assets/images/logo.png";

// misma lógica que en AuthContext
const buildAvatarUrl = (path) => {
  if (!path) return "";
  const base = import.meta.env.VITE_API_URL || "http://localhost:4000";
  if (/^https?:\/\//i.test(path)) return path;

  const cleaned = path
    ?.toString()
    .replace(/^uploads[\\/]/i, "")
    .replace(/^\/+/, "");

  return `${base}/uploads/${cleaned}`;
};

const Login = () => {
  const [correo, setCorreo] = useState("admin@nazcam.com");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState("");

  const { setUsuario } = useContext(AuthContext);
  const { mode, toggleTheme } = useContext(ThemeContext);
  const isDarkMode = mode === "dark";

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // Llamada al backend
      const data = await loginAdmin(correo, contrasena);

      // Normalizamos posibles nombres de propiedades del backend
      const token = data.token || data.accessToken;
      const rawUsuario = data.usuario || data.user;

      if (!token || !rawUsuario) {
        setError("Respuesta inválida del servidor. Falta token o usuario.");
        return;
      }

      // Obtenemos el nombre del rol (puede venir como string o como objeto)
      const rolNombre =
        typeof rawUsuario.rol === "string"
          ? rawUsuario.rol
          : rawUsuario.rol?.nombre;

      if (rolNombre !== "ADMIN") {
        setError("Solo el rol ADMIN puede acceder a esta aplicación.");
        return;
      }

      // Normalizamos la foto que venga del login
      const relativeFoto =
        rawUsuario.fotoPerfil || rawUsuario.foto_perfil || "";
      const fotoPerfil = buildAvatarUrl(relativeFoto);

      const usuario = {
        ...rawUsuario,
        relativeFoto,
        fotoPerfil,
      };

      // Limpiamos cualquier token/usuario previo para evitar conflictos
      sessionStorage.removeItem("nazcam_token");
      sessionStorage.removeItem("nazcam_usuario");

      // Guardamos el nuevo token y el usuario "normalizado"
      sessionStorage.setItem("nazcam_token", token);
      sessionStorage.setItem("nazcam_usuario", JSON.stringify(usuario));

      // Actualizamos el contexto
      setUsuario(usuario);

      // Redirigimos al inicio
      navigate("/");
    } catch (err) {
      console.error("Error al iniciar sesión:", err);
      const msg = err.response?.data?.message || "Error al iniciar sesión.";
      setError(msg);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      {/* Botón modo claro/oscuro */}
      <IconButton
        size="small"
        onClick={toggleTheme}
        sx={{
          position: "absolute",
          top: 16,
          right: 16,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          "&:hover": {
            bgcolor: "action.hover",
          },
        }}
      >
        {isDarkMode ? <LightModeIcon /> : <DarkModeIcon />}
      </IconButton>

      <Container maxWidth="xs">
        <Paper
          elevation={8}
          sx={{
            p: 4,
            borderRadius: 3,
            textAlign: "center",
          }}
        >
          {/* Logo */}
          <Box sx={{ mb: 2, display: "flex", justifyContent: "center" }}>
            <Box
              component="img"
              src={logo}
              alt="NazCam logo"
              sx={{ width: 90, height: 90, objectFit: "contain" }}
            />
          </Box>

          <Typography
            variant="h5"
            sx={{ fontWeight: 600, mb: 0.5, color: "primary.main" }}
          >
            NazCam
          </Typography>

          <Typography variant="body2" sx={{ mb: 3, color: "text.secondary" }}>
            Iniciar Sesión
          </Typography>

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ textAlign: "left" }}
          >
            <TextField
              fullWidth
              label="Correo NazCam"
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              margin="normal"
              size="small"
            />

            <TextField
              fullWidth
              label="Contraseña"
              type="password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              margin="normal"
              size="small"
            />

            {/* MENSAJE DE ERROR ENTRE CONTRASEÑA Y EL BOTÓN */}
            {error && (
              <Alert severity="error" sx={{ mt: 2, mb: 1, textAlign: "left" }}>
                {error}
              </Alert>
            )}

            <Box sx={{ textAlign: "center", mt: 3 }}>
              <Button
                type="submit"
                variant="contained"
                sx={{
                  px: 5,
                  py: 1,
                  fontWeight: 600,
                  borderRadius: 999,
                }}
              >
                INGRESAR
              </Button>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;
