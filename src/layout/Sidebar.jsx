import {
  Box,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useTheme,
} from "@mui/material";
import { Logout as LogoutIcon } from "@mui/icons-material";
import { Link } from "react-router-dom";
import logo from "../assets/images/logo.png";

const SidebarContent = ({
  menuItems = [],
  currentPath,
  onLogout,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "stretch",
        backgroundColor: isDark ? "#020617" : "#0f172a",
        color: "rgba(255,255,255,0.9)",
        borderRight: isDark
          ? "1px solid rgba(15,23,42,0.8)"
          : "1px solid rgba(15,23,42,0.9)",
      }}
    >
      <Toolbar
        sx={{
          px: 1.5,
          py: 1.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: "999px",
            backgroundColor: "#020617",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            border: "1px solid rgba(148,163,184,0.4)",
          }}
        >
          <Box
            component="img"
            src={logo}
            alt="NazCam Logo"
            sx={{
              width: 44,
              height: 44,
            }}
          />
        </Box>

        <Box sx={{ textAlign: "left" }}>
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, letterSpacing: 0.5, lineHeight: 1.1 }}
          >
            NazCam
          </Typography>
          <Typography
            variant="caption"
            sx={{ opacity: 0.7, display: "block" }}
          >
            Administrador
          </Typography>
        </Box>
      </Toolbar>

      <Divider sx={{ borderColor: "rgba(148,163,184,0.35)", mb: 1 }} />

      <Box sx={{ flexGrow: 1, py: 1, display: "flex", flexDirection: "column" }}>
        <List sx={{ px: 1.5 }}>
          {menuItems.map((item) => {
            const active = item.path === currentPath;

            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.4 }}>
                <ListItemButton
                  component={Link}
                  to={item.path}
                  sx={{
                    borderRadius: 1.5,
                    px: 1.4,
                    py: 0.9,
                    color: active
                      ? "#ffffff"
                      : "rgba(226,232,240,0.85)",
                    backgroundColor: active
                      ? "rgba(37,99,235,0.18)"
                      : "transparent",
                    position: "relative",
                    justifyContent: "flex-start",
                    "&::before": active
                      ? {
                          content: '""',
                          position: "absolute",
                          left: 6,
                          top: 8,
                          bottom: 8,
                          width: 3,
                          borderRadius: 999,
                          backgroundColor: theme.palette.primary.main,
                        }
                      : {},
                    "&:hover": {
                      backgroundColor: active
                        ? "rgba(37,99,235,0.20)"
                        : "rgba(15,23,42,0.65)",
                    },
                    transition: "all 0.18s ease",
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: "inherit",
                      minWidth: 40,
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>

                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: 14,
                      fontWeight: active ? 600 : 500,
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Divider sx={{ borderColor: "rgba(148,163,184,0.35)", mt: 1 }} />

      <Box sx={{ py: 1.5, px: 1.5 }}>
        <List>
          <ListItem disablePadding>
            <ListItemButton
              onClick={onLogout}
              sx={{
                borderRadius: 1.5,
                px: 1.4,
                py: 0.9,
                color: "rgba(248,250,252,0.85)",
                justifyContent: "flex-start",
                "&:hover": {
                  backgroundColor: "rgba(239,68,68,0.16)",
                  color: "#fecaca",
                },
                transition: "all 0.18s ease",
              }}
            >
              <ListItemIcon
                sx={{
                  color: "inherit",
                  minWidth: 40,
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <LogoutIcon fontSize="small" />
              </ListItemIcon>

              <ListItemText
                primary="Cerrar sesión"
                primaryTypographyProps={{
                  fontSize: 13,
                  fontWeight: 500,
                }}
              />
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
    </Box>
  );
};

const Sidebar = ({
  drawerWidth,
  mobileOpen,
  onToggleDrawer,
  menuItems,
  currentPath,
  onLogout,
}) => {
  const safeMenuItems = Array.isArray(menuItems) ? menuItems : [];

  return (
    <Box
      component="nav"
      sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      aria-label="sidebar"
    >
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onToggleDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", sm: "none" },
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
          },
        }}
      >
        <SidebarContent
          menuItems={safeMenuItems}
          currentPath={currentPath}
          onLogout={onLogout}
        />
      </Drawer>

      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", sm: "block" },
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
          },
        }}
        open
      >
        <SidebarContent
          menuItems={safeMenuItems}
          currentPath={currentPath}
          onLogout={onLogout}
        />
      </Drawer>
    </Box>
  );
};

export default Sidebar;
