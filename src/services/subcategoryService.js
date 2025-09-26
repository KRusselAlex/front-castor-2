import axios from "axios";
import config from "../API/URL";
const { API_URL, API_KEY } = config;

export const fetchSubcategories = async (parentId) => {
  try {
    const response = await axios.get(`${API_URL}/api/categories/${parentId}/subcategories`, {
      headers: {
        "API-Key": `${API_KEY}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération des sous-catégories:", error);
    throw error;
  }
};

export const fetchAllSubcategories = async () => {
  try {
    const response = await axios.get(`${API_URL}/api/admin/subcategory`, {
      headers: {
        "API-Key": `${API_KEY}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération de toutes les sous-catégories:", error);
    throw error;
  }
};

export const fetchSubcategoryById = async (parentId, subcategoryId) => {
  try {
    const response = await axios.get(`${API_URL}/api/categories/${parentId}/subcategories/${subcategoryId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération de la sous-catégorie:", error);
    throw error;
  }
};

export const createSubcategory = async (parentId, subcategoryData) => {
  try {
    const response = await axios.post(`${API_URL}/api/categories/${parentId}/subcategories`, subcategoryData, {
      headers: {
        "API-Key": `${API_KEY}`,
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la création de la sous-catégorie:", error);
    throw error;
  }
};

export const updateSubcategory = async (parentId, subcategoryId, subcategoryData) => {
  try {
    const response = await axios.patch(`${API_URL}/api/categories/${parentId}/subcategories/${subcategoryId}`, subcategoryData, {
      headers: {
        "API-Key": `${API_KEY}`,
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la sous-catégorie:", error);
    throw error;
  }
};

export const deleteSubcategory = async (parentId, subcategoryId) => {
  try {
    const response = await axios.delete(`${API_URL}/api/categories/${parentId}/subcategories/${subcategoryId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la suppression de la sous-catégorie:", error);
    throw error;
  }
}; 