import axios from "axios";
import { toast } from "react-toastify";
import config from "../API/URL";
const { API_URL, API_KEY } = config;

export const fetchProducts = async (filters = {}, page = 1, limit = 10) => {
  // Si aucun filtre n'est fourni et qu'on est sur la première page, on fait un appel simple
  if (Object.keys(filters).length === 0 && page === 1 && limit === 10) {
    // Nouvelle route du backend v2
    const response = await axios.get(`${API_URL}/api/products`, {
      headers: {
        "API-Key": `${API_KEY}`,
      },
    });
    return response.data;
  } else {
    // Sinon, on utilise les filtres et la pagination
    const queryParams = new URLSearchParams({ page, limit, ...filters });
    
    try {
      // Nouvelle route du backend v2
      const response = await axios.get(`${API_URL}/api/products?${queryParams}`, {
        headers: {
          "API-Key": `${API_KEY}`,
        },
      });
      
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

export const fetchFlashProducts = async (page = 1, limit = 10) => {
  try {
    // Nouvelle route du backend v2
    const response = await axios.get(`${API_URL}/api/products/flash?page=${page}&limit=${limit}`, {
      headers: {
        "API-Key": `${API_KEY}`,
      },
    });
    
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération des produits flash:", error);
    throw error;
  }
};

export const fetchProductById = async (productId) => {
  try {
    // Nouvelle route du backend v2
    const response = await axios.get(`${API_URL}/api/products/${productId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
      },
    });
    
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération du produit:", error);
    throw error;
  }
};

// Méthode admin pour récupérer un produit (tous statuts)
export const fetchProductByIdAdmin = async (productId) => {
  try {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      toast.error("Token d'authentification manquant");
      return { success: false, message: "Token d'authentification manquant" };
    }

    // Route admin du backend v2
    const response = await axios.get(`${API_URL}/api/admin/products/${productId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération du produit admin:", error);
    throw error;
  }
};

export const fetchProductsByCategory = async (categoryId) => {
  try {
    // Nouvelle route du backend v2
    const response = await axios.get(`${API_URL}/api/products/category/${categoryId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
      },
    });
    
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération des produits par catégorie:", error);
    throw error;
  }
};

// MÉTHODES ADMIN
export const createProduct = async (productData, files) => {
  try {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      toast.error("Token d'authentification manquant");
      return { success: false, message: "Token d'authentification manquant" };
    }


    
    // Préparer les données avec FormData pour les fichiers
    const formData = new FormData();
    
    // Ajouter les données du produit de manière explicite
    if (productData.name) formData.append("name", productData.name);
    if (productData.description) formData.append("description", productData.description);
    if (productData.price !== undefined) formData.append("price", productData.price);
    if (productData.discounted_price !== undefined) formData.append("discounted_price", productData.discounted_price);
    if (productData.expiration) formData.append("expiration", productData.expiration);
    if (productData.is_flash !== undefined) formData.append("is_flash", productData.is_flash);
    if (productData.status) formData.append("status", productData.status);
    
    // Gestion des catégories
    if (productData.parentCategory) formData.append("parentCategory", productData.parentCategory);
    if (productData.subcategory) formData.append("subcategory", productData.subcategory);
    if (productData.categories) formData.append("categories", productData.categories);
    
    // Ajouter les fichiers
    if (files && files.length > 0) {
      files.forEach((file, index) => {
        formData.append('images', file);
      });
    }
    
    // Nouvelle route du backend v2
    const response = await axios.post(`${API_URL}/api/admin/products`, formData, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
        // Ne pas définir Content-Type pour FormData
      },
    });
    
    const { data } = response;

    
    return { success: true, product: data };
  } catch (error) {
    console.error("Service - Erreur création produit:", error.response?.data || error.message);
    const message = error.response?.data?.message || "Erreur lors de la création du produit. Veuillez réessayer.";
    toast.error(message);
    return { success: false, message };
  }
};

// Méthodes admin pour récupérer tous les produits (tous statuts)
export const fetchProductsAdmin = async (filters = {}, page = 1, limit = 10) => {
  try {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      toast.error("Token d'authentification manquant");
      return { success: false, message: "Token d'authentification manquant" };
    }

    // Construire les paramètres de requête
    const queryParams = new URLSearchParams();
    queryParams.append('page', page);
    queryParams.append('limit', limit);
    
    // Ajouter les filtres valides
    if (filters.search) queryParams.append('search', filters.search);
    if (filters.is_flash !== undefined && filters.is_flash !== null) {
      queryParams.append('is_flash', filters.is_flash.toString());
    }
    if (filters.status && filters.status !== "all") {
      queryParams.append('status', filters.status);
    }
    
    const response = await axios.get(`${API_URL}/api/admin/products?${queryParams}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    
    return response.data;
  } catch (error) {
    console.error("Service - Erreur récupération produits admin:", error.response?.data || error.message);
    throw error;
  }
};

export const fetchFlashProductsAdmin = async (page = 1, limit = 10) => {
  try {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      toast.error("Token d'authentification manquant");
      return { success: false, message: "Token d'authentification manquant" };
    }

    const response = await axios.get(`${API_URL}/api/admin/products/flash?page=${page}&limit=${limit}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération des produits flash admin:", error);
    throw error;
  }
};

export const fetchProductsByCategoryAdmin = async (categoryId) => {
  try {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      toast.error("Token d'authentification manquant");
      return { success: false, message: "Token d'authentification manquant" };
    }

    const response = await axios.get(`${API_URL}/api/admin/products/category/${categoryId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    
    return response.data;
  } catch (error) {
    console.error("Erreur lors de la récupération des produits par catégorie admin:", error);
    throw error;
  }
};

export const updateProduct = async (productId, productData, files) => {
  try {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      toast.error("Token d'authentification manquant");
      return { success: false, message: "Token d'authentification manquant" };
    }


    
    // Préparer les données avec FormData pour les fichiers
    const formData = new FormData();
    
    // Ajouter les données du produit
    Object.keys(productData).forEach(key => {
      if (productData[key] !== undefined && productData[key] !== null) {
        // Gérer les tableaux correctement
        if (Array.isArray(productData[key])) {
          productData[key].forEach((item, index) => {
            formData.append(`${key}[${index}]`, item);
          });
        } else {
          formData.append(key, productData[key]);
        }
      }
    });
    

    
    // Ajouter les fichiers
    if (files && files.length > 0) {
      files.forEach((file, index) => {
        formData.append('images', file);
      });
    }
    

    
    // Nouvelle route du backend v2
    const response = await axios.patch(`${API_URL}/api/admin/products/${productId}`, formData, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
        // Ne pas définir Content-Type pour FormData
      },
    });
    
    const { data } = response;

    
    return { success: true, product: data };
  } catch (error) {
    console.error("Service - Erreur mise à jour produit:", error.response?.data || error.message);
    const message = error.response?.data?.message || "Erreur lors de la mise à jour du produit. Veuillez réessayer.";
    toast.error(message);
    return { success: false, message };
  }
};

export const deleteProduct = async (productId) => {
  try {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      toast.error("Token d'authentification manquant");
      return { success: false, message: "Token d'authentification manquant" };
    }


    
    // Nouvelle route du backend v2
    const response = await axios.delete(`${API_URL}/api/admin/products/${productId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    

    
    return { success: true, productId };
  } catch (error) {
    console.error("Service - Erreur suppression produit:", error.response?.data || error.message);
    const message = error.response?.data?.message || "Erreur lors de la suppression du produit. Veuillez réessayer.";
    toast.error(message);
    return { success: false, message };
  }
};