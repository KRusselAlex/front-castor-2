import axios from "axios";
import { toast } from "react-toastify";
import config from "../API/URL";
const { API_URL, API_KEY } = config;

// Les méthodes GET n'ont pas besoin d'authentification par token
export const fetchCategories = async () => {
  try {
    const response = await axios.get(`${API_URL}/api/category`, {
      headers: {
        "API-Key": `${API_KEY}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération des catégories:", error);
    throw error;
  }
};

export const fetchCategoryById = async (categoryId) => {
  try {
    const response = await axios.get(`${API_URL}/api/category/${categoryId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
      },
    });
    
    // Standardiser la réponse pour correspondre au format attendu par le frontend
    return {
      success: true,
      category: response.data
    };
  } catch (error) {
    console.error("Erreur lors de la récupération de la catégorie:", error);
    
    // En cas d'erreur, on retourne un objet standardisé avec success: false
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la récupération de la catégorie",
      category: null
    };
  }
};

// Récupérer tous les produits d'une catégorie, incluant les produits des sous-catégories
export const fetchCategoryProducts = async (categoryId) => {
  try {
    const response = await axios.get(`${API_URL}/api/category/${categoryId}/products`, {
      headers: {
        "API-Key": `${API_KEY}`,
      },
    });
    
    // Le backend retourne directement un tableau de produits
    // On le standardise pour correspondre au format attendu par le frontend
    return {
      success: true,
      products: response.data || []
    };
  } catch (error) {
    console.error("Erreur lors de la récupération des produits de la catégorie:", error);
    
    // En cas d'erreur, on retourne un objet standardisé avec success: false
    return {
      success: false,
      message: error.response?.data?.message || "Erreur lors de la récupération des produits",
      products: []
    };
  }
};

// MÉTHODES POUR LES CATÉGORIES PRINCIPALES
// ----------------------------------------

// Créer une catégorie principale
export const createCategory = async (categoryData) => {
  try {
    const response = await axios.post(`${API_URL}/api/admin/category`, categoryData, {
      headers: {
        "API-Key": `${API_KEY}`,
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la création de la catégorie:", error);
    throw error;
  }
};

// Mettre à jour une catégorie principale
export const updateCategory = async (categoryId, categoryData) => {
  try {
    const response = await axios.patch(`${API_URL}/api/admin/category/${categoryId}`, categoryData, {
      headers: {
        "API-Key": `${API_KEY}`,
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la catégorie:", error);
    throw error;
  }
};

// Supprimer une catégorie principale
export const deleteCategory = async (categoryId) => {
  try {
    const response = await axios.delete(`${API_URL}/api/admin/category/${categoryId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la suppression de la catégorie:", error);
    throw error;
  }
};

// Mettre à jour les compteurs de produits pour toutes les catégories
export const updateProductCounts = async () => {
  try {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      toast.error("Token d'authentification manquant");
      return { success: false, message: "Token d'authentification manquant" };
    }

    // Note: Cette route n'existe pas encore dans le backend v2
    // Les compteurs sont mis à jour automatiquement

    
    return { success: true, message: "Les compteurs sont mis à jour automatiquement" };
  } catch (error) {
    const message =
      error.response?.data?.message ||
      "Erreur lors de la mise à jour des compteurs. Veuillez réessayer.";
    toast.error(message);
    return { success: false, message };
  }
};
