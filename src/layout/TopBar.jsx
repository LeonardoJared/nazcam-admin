// src/layout/TopBar.jsx
import { useContext } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Avatar,
  Tooltip,
  useTheme,
  Paper,
} from "@mui/material";
import {
  Menu as MenuIcon,
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
} from "@mui/icons-material";
import { ThemeContext } from "../context/ThemeContext";
import { AdminPanelSettings } from "@mui/icons-material";


const TopBar = ({ drawerWidth, pageTitle, usuario, onToggleDrawer }) => {
  const { mode, toggleTheme } = useContext(ThemeContext);
  const theme = useTheme();

  const rol =
    typeof usuario?.rol === "string"
      ? usuario.rol
      : usuario?.rol?.nombre || "ADMIN";

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: { sm: `calc(100% - ${drawerWidth}px)` },
        ml: { sm: `${drawerWidth}px` },
        backgroundColor: "transparent",
      }}
    >
      <Toolbar
        sx={{
          minHeight: 72,
          px: { xs: 1, sm: 3 },
        }}
      >
        <Paper
          elevation={3}
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 2,
            py: 1,
            borderRadius: 3,
          }}
        >
          {/* IZQUIERDA: menú + título */}
          <Box display="flex" alignItems="center" gap={2}>
            <IconButton
              color="inherit"
              edge="start"
              onClick={onToggleDrawer}
              sx={{ display: { sm: "none" } }}
            >
              <MenuIcon />
            </IconButton>

            <Box>
              <Typography variant="h6" fontWeight={600}>
                {pageTitle}
              </Typography>
            </Box>
          </Box>

          {/* DERECHA: modo oscuro + usuario */}
          <Box display="flex" alignItems="center" gap={2}>
            <Tooltip title={mode === "dark" ? "Modo claro" : "Modo oscuro"}>
              <IconButton size="small" onClick={toggleTheme}>
                {mode === "dark" ? (
                  <DarkModeIcon fontSize="small" />
                ) : (
                  <LightModeIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>

            <Typography
              sx={{
                mx: 1.5,
                fontSize: 18,
                opacity: 0.6,
                fontWeight: 800,
                color:
                  theme.palette.mode === "light"
                    ? theme.palette.text.secondary
                    : "#e5e7eb",
              }}
            >
              |
            </Typography>

            <Box display="flex" alignItems="center" gap={1.5}>
              <Box textAlign="right">
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  Hola, {usuario?.nombres || "Usuario"}!
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ opacity: 0.7, textTransform: "uppercase" }}
                >
                  {rol}
                </Typography>
              </Box>

              <Avatar
                sx={{
                  width: 34,
                  height: 34,
                  bgcolor:
                    theme.palette.mode === "light"
                      ? theme.palette.primary.main
                      : "#111827",
                  color: "#f9fafb",
                  fontSize: 18,
                  fontWeight: 600,
                  border:
                    theme.palette.mode === "dark"
                      ? "1px solid rgba(249,250,251,0.8)"
                      : "none",
                }}
              >
                <AdminPanelSettings sx={{ fontSize: 22 }} />
              </Avatar>
            </Box>
          </Box>
        </Paper>
      </Toolbar>
    </AppBar>
  );
};

export default TopBar;
