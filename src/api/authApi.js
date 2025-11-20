import axiosClient from "./axiosClient";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

const mapUsuario = (usuario) => {
  if (!usuario) return usuario;

  let fotoPerfil = usuario.fotoPerfil;

  // Si viene algo tipo "avatars/archivo.jpg", armamos la URL completa
  if (fotoPerfil && !/^https?:\/\//i.test(fotoPerfil)) {
    fotoPerfil = `${API_BASE}/uploads/${fotoPerfil.replace(
      /^\/?uploads\//,
      ""
    )}`;
  }

  return {
    ...usuario,
    fotoPerfil,
  };
};

export const loginAdmin = async (correo, contrasena) => {
  const res = await axiosClient.post("/auth/login", {
    correo,
    contrasena,
    origen_app: "WEB",
  });

  const data = res.data || {};
  return {
    ...data,
    usuario: mapUsuario(data.usuario),
  };
};

export const getMe = async () => {
  const res = await axiosClient.get("/auth/me");
  const data = res.data || {};
  return {
    ...data,
    usuario: mapUsuario(data.usuario),
  };
};
