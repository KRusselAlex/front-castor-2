import axios from "axios";
import config from "../API/URL";
const { API_URL, API_KEY } = config;

export const fetchAdministrators = async (params = {}) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  const queryParams = {
    page: params.page || 1,
    limit: params.limit || 10,
    ...(params.first_name && { first_name: params.first_name }),
    ...(params.role && { role: params.role })
  };

  // console.log('[ADMIN SERVICE] fetchAdministrators - params:', queryParams);
  try {
    const response = await axios.get(`${API_URL}/api/admin/user`, {
      params: queryParams,
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    // console.log('[ADMIN SERVICE] fetchAdministrators - response:', response);
    return response.data;
  } catch (error) {
    // console.error('[ADMIN SERVICE] fetchAdministrators - error:', error);
    throw error;
  }
};

export const fetchAdministratorById = async (id) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  try {
    const response = await axios.get(`${API_URL}/api/administrators/${id}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createAdministrator = async (administratorData) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  try {
    const response = await axios.post(`${API_URL}/api/admin/user/create`, administratorData, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateAdministrator = async (id, administratorData) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  try {
    const response = await axios.put(`${API_URL}/api/admin/user/${id}`, administratorData, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteAdministrator = async (id) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  try {
    const response = await axios.delete(`${API_URL}/api/admin/user/${id}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
}; 