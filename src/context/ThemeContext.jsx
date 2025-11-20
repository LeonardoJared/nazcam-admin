/* eslint-disable react-refresh/only-export-components */

import { createContext, useEffect, useMemo, useState } from "react";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";

export const ThemeContext = createContext({
  mode: "light",
  toggleTheme: () => {},
});

const baseThemeOptions = {
  palette: {
    primary: {
      main: "#0059ffcb",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#345997ff",
    },
  },
  typography: {
    fontFamily: "'Poppins', 'Roboto', sans-serif",
  },
};

export const ThemeProviderNazCam = ({ children }) => {
  const [mode, setMode] = useState(
    () => localStorage.getItem("nazcam_theme_mode") || "light"
  );

  useEffect(() => {
    localStorage.setItem("nazcam_theme_mode", mode);
  }, [mode]);

  const toggleTheme = () => {
    setMode((prev) => (prev === "light" ? "dark" : "light"));
  };

  const theme = useMemo(
    () =>
      createTheme({
        ...baseThemeOptions,
        palette: {
          ...baseThemeOptions.palette,
          mode,
          ...(mode === "light"
            ? {
                background: {
                  default: "#f5f7fa",
                  paper: "#ffffff",
                },
              }
            : {
                background: {
                  default: "#25262bff",
                  paper: "#0b1220",
                },
              }),
        },
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                textTransform: "none",
                borderRadius: 999,
                fontWeight: 500,
                ...(mode === "dark" && {
                  "&.MuiButton-textPrimary": {
                    color: "#e5e7eb",
                    "&:hover": {
                      backgroundColor: "rgba(148,163,184,0.12)",
                    },
                  },
                  "&.MuiButton-outlinedPrimary": {
                    color: "#e5e7eb",
                    borderColor: "rgba(148,163,184,0.7)",
                    "&:hover": {
                      borderColor: "#e5e7eb",
                      backgroundColor: "rgba(15,23,42,0.9)",
                    },
                  },
                }),
              },
            },
          },
          MuiIconButton: {
            styleOverrides: {
              root: {
                ...(mode === "dark" && {
                  color: "#e5e7eb",
                }),
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: {
                ...(mode === "dark" && {
                  backgroundColor: "#0b1220",
                }),
              },
            },
          },
        },
      }),
    [mode]
  );

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};
