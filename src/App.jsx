import { useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Usuarios from "./pages/Usuarios";
import Camaras from "./pages/Camaras";
import Reportes from "./pages/Reportes";
import Ajustes from "./pages/Ajustes";
import Layout from "./layout/Layout";
import { AuthContext } from "./context/AuthContext";

const App = () => {
  const { usuario, cargando } = useContext(AuthContext);

  if (cargando) {
    return <p style={{ padding: "2rem" }}>Verificando sesión...</p>;
  }

  return (
    <BrowserRouter>
      <Routes>
        {!usuario ? (
          <>
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </>
        ) : (
          <>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/usuarios" element={<Usuarios />} />
              <Route path="/camaras" element={<Camaras />} />
              <Route path="/reportes" element={<Reportes />} />
              <Route path="/ajustes" element={<Ajustes />} /> 
            </Route>
            <Route path="*" element={<Navigate to="/" />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
};

export default App;
