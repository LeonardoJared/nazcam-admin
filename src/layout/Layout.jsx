import { useContext, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

import { Box, CssBaseline, Toolbar } from "@mui/material";
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  VideoCameraBack as CameraIcon,
  Assessment as ReportIcon,
  Settings as SettingsIcon,
} from "@mui/icons-material";

import TopBar from "./TopBar";
import Sidebar from "./Sidebar";

const drawerWidth = 260;

const TITULOS_POR_RUTA = {
  "/": "Dashboard",
  "/usuarios": "Usuarios",
  "/camaras": "Cámaras",
  "/reportes": "Reportes",
  "/ajustes": "Ajustes",
};

export default function Layout() {
  const { usuario, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen((prev) => !prev);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/" },
    { text: "Usuarios", icon: <PeopleIcon />, path: "/usuarios" },
    { text: "Cámaras", icon: <CameraIcon />, path: "/camaras" },
    { text: "Reportes", icon: <ReportIcon />, path: "/reportes" },
    { text: "Ajustes", icon: <SettingsIcon />, path: "/ajustes" },
  ];

  const pageTitle = TITULOS_POR_RUTA[location.pathname] || "";

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <CssBaseline />

      <TopBar
        drawerWidth={drawerWidth}
        pageTitle={pageTitle}
        usuario={usuario}
        onToggleDrawer={handleDrawerToggle}
      />

      <Sidebar
        drawerWidth={drawerWidth}
        mobileOpen={mobileOpen}
        onToggleDrawer={handleDrawerToggle}
        menuItems={menuItems}
        currentPath={location.pathname}
        onLogout={handleLogout}
      />

      <Box
        component="main"
        sx={(theme) => ({
          flexGrow: 1,
          p: { xs: 2, md: 3 },
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          backgroundColor: theme.palette.background.default,
          transition: "background-color 0.25s ease",
        })}
      >
        <Toolbar />
        <Box
          sx={{
            maxWidth: "1280px",
            mx: "auto",
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
