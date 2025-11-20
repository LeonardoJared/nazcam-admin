import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProviderNazCam } from "./context/ThemeContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProviderNazCam>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ThemeProviderNazCam>
  </React.StrictMode>
);
