import axiosClient from "./axiosClient";

export const getRoles = async () => {
  const res = await axiosClient.get("/roles");
  return res.data;
};
