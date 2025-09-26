import React, { useState, useEffect } from "react";
import { UploadCloud, X, ArrowLeft, Save, Image as ImageIcon, Trash2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { fetchCategoriesAsync } from "../../../store/categorySlice";
import { updateProductThunk, fetchProductByIdAdminThunk } from "../../../store/productSlice";
import { toast } from "react-toastify";

const EditProduct = ({ toggleEditProduct, onProductUpdated, product }) => {
  const dispatch = useDispatch();
  const { items: categories = [] } = useSelector((state) => state.categories);
  const { loadingSingleProduct: loading, error } = useSelector((state) => state.products);

  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [discounted_price, setDiscounted_price] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productExpiration, setProductExpiration] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [productSubcategory, setProductSubcategory] = useState("");
  const [productImages, setProductImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [reduction, setReduction] = useState("");
  const [isFlash, setIsFlash] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [productStatus, setProductStatus] = useState("approved");

  // Charger les détails du produit lorsque le composant est monté
  useEffect(() => {
    if (product) {
      setProductName(product.name || "");
      
      // Les prix sont déjà en francs CFA dans la base de données
      const priceInUnits = product.price ? product.price.toString() : "";
      setProductPrice(priceInUnits);
      
      const discountedPriceInUnits = product.discounted_price ? product.discounted_price.toString() : "";
      setDiscounted_price(discountedPriceInUnits);
      
      // Calculer le pourcentage de réduction si les deux prix sont définis
      if (product.price && product.discounted_price) {
        const reduc = Math.round(((product.price - product.discounted_price) / product.price) * 100);
        setReduction(reduc.toString());
      }
      
      setProductDescription(product.description || "");
      
      // Formater la date d'expiration pour l'input date
      if (product.expiration) {
        const date = new Date(product.expiration);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        setProductExpiration(`${year}-${month}-${day}`);
      } else {
        setProductExpiration("");
      }
      
      // Gestion de la catégorie et sous-catégorie
      if (product.parentCategory && product.subcategory) {
        // Si le produit a une catégorie parente ET une sous-catégorie
        setProductCategory(product.parentCategory);
        setProductSubcategory(product.subcategory);
      } else if (product.parentCategory) {
        // Si le produit a seulement une catégorie parente
        setProductCategory(product.parentCategory);
        setProductSubcategory("");
      } else if (product.categories && product.categories.length > 0) {
        // Si le produit utilise l'ancien système (tableau categories)
        // Prendre la première catégorie comme catégorie principale
        setProductCategory(product.categories[0]);
        setProductSubcategory("");
      }
      
      setIsFlash(product.is_flash || false);
      setProductStatus(product.status || "approved");
      
      // Stocker les images existantes et les afficher
      if (product.images && product.images.length > 0) {
        // Les images existantes peuvent être des objets avec une propriété url ou directement des URLs
        const existingImageUrls = product.images.map(img => {
          // Si c'est un objet avec une propriété url
          if (typeof img === 'object' && img.url) {
            return img.url;
          }
          // Si c'est directement une URL
          return img;
        });
        
        setExistingImages(product.images);
        setPreviewImages(existingImageUrls);
      } else {
        setExistingImages([]);
        setPreviewImages([]);
      }
    }
    
    // Charger les catégories
    dispatch(fetchCategoriesAsync());
  }, [product, dispatch]);

  // Gestionnaire pour le téléchargement d'images
  const handleImageUpload = (event) => {
    const files = Array.from(event.target.files);
    
    // Stocker les fichiers réels pour l'upload
    setProductImages((prevImages) => [...prevImages, ...files]);
    
    // Générer les URLs pour la prévisualisation
    const newPreviewUrls = files.map((file) => URL.createObjectURL(file));
    setPreviewImages((prevUrls) => [...prevUrls, ...newPreviewUrls]);
  };

  // Retirer une image
  const removeImage = (index) => {
    // Si l'index est dans la plage des images existantes
    if (index < existingImages.length) {
      const newExistingImages = [...existingImages];
      newExistingImages.splice(index, 1);
      setExistingImages(newExistingImages);
      
      // Mettre à jour les previews en supprimant l'image correspondante
      const newPreviewImages = [...previewImages];
      newPreviewImages.splice(index, 1);
      setPreviewImages(newPreviewImages);
    } 
    // Si l'index est dans la plage des nouvelles images
    else {
      const newIndex = index - existingImages.length;
      const newProductImages = [...productImages];
      newProductImages.splice(newIndex, 1);
      setProductImages(newProductImages);
      
      // Mettre à jour les previews en supprimant l'image correspondante
      const newPreviewImages = [...previewImages];
      newPreviewImages.splice(index, 1);
      setPreviewImages(newPreviewImages);
    }
  };

  // Effacer toutes les images
  const clearAllImages = () => {
    setProductImages([]);
    setExistingImages([]);
    setPreviewImages([]);
  };

  // Calculer l'aperçu des images finales selon le mode choisi
  const getFinalImagesPreview = () => {
    if (productImages.length === 0) {
      return existingImages.filter(img => {
        const imgUrl = typeof img === 'object' && img.url ? img.url : img;
        return previewImages.includes(imgUrl);
      });
    }

    const remainingExistingImages = existingImages.filter(img => {
      const imgUrl = typeof img === 'object' && img.url ? img.url : img;
      return previewImages.includes(imgUrl);
    });

    return [...remainingExistingImages, ...productImages.map(file => URL.createObjectURL(file))];
  };

  // Gestion du changement de catégorie principale
  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;
    setProductCategory(categoryId);
    setProductSubcategory(""); // Réinitialiser la sous-catégorie lors du changement de catégorie
    
    if (categoryId) {
      // Charger les sous-catégories pour cette catégorie
      // dispatch(fetchSubcategoriesAsync(categoryId)); // This line is removed
    }
  };

  // Effet pour calculer le prix après réduction
  useEffect(() => {
    if (productPrice && reduction) {
      const calculatedDiscountedPrice = productPrice - (productPrice * reduction / 100);
      // S'assurer que le prix réduit n'est jamais négatif
      const safeDiscountedPrice = Math.max(0, calculatedDiscountedPrice);
      setDiscounted_price(safeDiscountedPrice.toFixed(2)); // Arrondir à 2 décimales
    } else if (productPrice && !reduction) {
      setDiscounted_price("");
    }
  }, [productPrice, reduction]);

  // Soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Préparer les données pour l'update (même structure qu'AddProduct)
      const productData = {
        name: productName,
        price: Math.round(parseFloat(productPrice)), // Prix en francs CFA (pas de conversion)
        description: productDescription,
        expiration: productExpiration,
        is_flash: isFlash,
        status: productStatus
      };

      // Gestion des catégories et sous-catégories
      if (productSubcategory) {
        // Si une sous-catégorie est sélectionnée, utiliser le format parentCategory + subcategory
        productData.parentCategory = productCategory;
        productData.subcategory = productSubcategory;
      } else if (productCategory) {
        // Sinon, utiliser la catégorie principale dans le champ categories
        productData.categories = productCategory;
      }

      // Ajouter le prix réduit s'il existe
      if (discounted_price) {
        const discountedPriceValue = parseFloat(discounted_price);
        if (discountedPriceValue < 0) {
          toast.error("Le prix réduit ne peut pas être négatif");
          setIsSubmitting(false);
          return;
        }
        const discountedPriceInFrancs = Math.round(discountedPriceValue); // Prix en francs CFA
        productData.discounted_price = discountedPriceInFrancs;
      }

      // Gestion des images : identifier les images à supprimer et les nouvelles
      const imagesToDelete = [];
      
      // Vérifier quelles images existantes ont été supprimées
      if (product.images && product.images.length > 0) {
        product.images.forEach((originalImg, index) => {
          const originalUrl = typeof originalImg === 'object' && originalImg.url ? originalImg.url : originalImg;
          const stillExists = previewImages.some(previewUrl => previewUrl === originalUrl);
          
          if (!stillExists) {
            imagesToDelete.push(originalUrl);
          }
        });
      }
      
      // Ajouter les images à supprimer si il y en a
      if (imagesToDelete.length > 0) {
        productData.imagesToDelete = imagesToDelete;
      } else {
        // Toujours inclure imagesToDelete comme tableau vide pour respecter le DTO
        productData.imagesToDelete = [];
      }
      
      // Gestion du mode de mise à jour des images
      // productData.imageUpdateMode = imageUpdateMode; // This line is removed

      // Mettre à jour le produit avec la même structure qu'AddProduct
      await dispatch(updateProductThunk({ 
        productId: product._id, 
        productData,
        files: productImages 
      })).unwrap();
      
      toast.success("Produit mis à jour avec succès !");
      
      if (onProductUpdated) {
        onProductUpdated();
      }
      
      // toggleEditProduct(); // Supprimé - onProductUpdated gère la fermeture
    } catch (error) {
      toast.error("Erreur lors de la mise à jour du produit");
      console.error("Erreur lors de la mise à jour du produit :", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen bg-gray-50 p-4 md:p-6"
    >
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-xl shadow-lg overflow-hidden"
        >
          {/* Header */}
          <div className="border-b border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleEditProduct}
                  className="p-2 rounded-lg bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white hover:opacity-90 transition-opacity"
                >
                  <ArrowLeft className="w-5 h-5" />
                </motion.button>
                <h2 className="text-xl font-bold bg-gradient-to-r from-[#8B4513] to-[#D2691E] inline-block text-transparent bg-clip-text">
                  Modifier le produit
                </h2>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Section Images */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="space-y-6"
              >
                <div className="bg-gray-50 p-6 rounded-xl border-2 border-dashed border-gray-300">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <ImageIcon className="w-5 h-5 text-gray-500" />
                        Images du produit
                        {previewImages.length > 0 && (
                          <span className="text-sm font-normal text-gray-500 bg-white px-2 py-1 rounded-full border border-gray-200">
                            {previewImages.length} image{previewImages.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </h3>
                      {previewImages.length > 0 && (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          type="button"
                          onClick={clearAllImages}
                          className="text-red-500 hover:text-red-700 text-sm font-medium"
                        >
                          Tout supprimer
                        </motion.button>
                      )}
                    </div>

                    {/* Information sur le comportement des images */}
                    {productImages.length > 0 && (
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <div className="flex items-start">
                          <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <div className="ml-3">
                            <h3 className="text-sm font-medium text-blue-800">
                              Gestion des images
                            </h3>
                            <div className="mt-2 text-sm text-blue-700">
                              <p>Les nouvelles images seront <strong>ajoutées</strong> aux images existantes.</p>
                              <p className="mt-1">Utilisez le bouton "Supprimer" sur chaque image pour les retirer si nécessaire.</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="relative min-h-[200px] flex items-center justify-center">
                      <AnimatePresence>
                        {previewImages.length > 0 ? (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="w-full"
                          >
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full mb-4">
                              {previewImages.map((image, index) => (
                                <motion.div
                                  key={`image-${index}`}
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.8 }}
                                  className="relative group aspect-square"
                                >
                                  <img
                                    src={image}
                                    alt={`Aperçu ${index + 1}`}
                                    className="w-full h-full object-cover rounded-lg shadow-md"
                                    onError={(e) => {
                                      console.error(`Erreur de chargement de l'image ${index}:`, image);
                                      e.target.src = "/images/placeholder-150.png";
                                    }}
                                  />
                                  <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    type="button"
                                    onClick={() => removeImage(index)}
                                    className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <X className="w-4 h-4" />
                                  </motion.button>
                                  <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    type="button"
                                    onClick={() => removeImage(index)}
                                    className="absolute bottom-0 left-0 right-0 p-1 bg-red-500 text-white text-xs font-medium"
                                  >
                                    Supprimer
                                  </motion.button>
                                </motion.div>
                              ))}
                            </div>
                            
                            <div className="flex flex-wrap gap-2 mt-4 justify-center">
                              <label className="inline-block">
                                <span className="cursor-pointer rounded-md bg-white px-3 py-2 text-sm font-semibold text-[#8B4513] shadow-sm ring-1 ring-inset ring-[#8B4513] hover:bg-[#8B4513] hover:text-white transition-colors">
                                  Parcourir plusieurs
                                </span>
                                <input
                                  type="file"
                                  multiple
                                  accept="image/*"
                                  onChange={handleImageUpload}
                                  className="hidden"
                                />
                              </label>
                              <label className="inline-block">
                                <span className="cursor-pointer rounded-md bg-white px-3 py-2 text-sm font-semibold text-[#8B4513] shadow-sm ring-1 ring-inset ring-[#8B4513] hover:bg-[#8B4513] hover:text-white transition-colors">
                                  Ajouter une image
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleImageUpload}
                                  className="hidden"
                                />
                              </label>
                            </div>
                            <p className="mt-2 text-xs text-gray-500 text-center">
                              Vous pouvez ajouter vos images une par une ou sélectionner plusieurs à la fois
                            </p>
                          </motion.div>
                        ) : (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center"
                          >
                            <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                            <p className="mt-2 text-sm text-gray-600">
                              Glissez-déposez vos images ici ou
                            </p>
                            <div className="flex flex-wrap gap-2 mt-2">
                              <label className="inline-block">
                                <span className="cursor-pointer rounded-md bg-white px-3 py-2 text-sm font-semibold text-[#8B4513] shadow-sm ring-1 ring-inset ring-[#8B4513] hover:bg-[#8B4513] hover:text-white transition-colors">
                                  Parcourir plusieurs
                                </span>
                                <input
                                  type="file"
                                  multiple
                                  accept="image/*"
                                  onChange={handleImageUpload}
                                  className="hidden"
                                />
                              </label>
                              <label className="inline-block">
                                <span className="cursor-pointer rounded-md bg-white px-3 py-2 text-sm font-semibold text-[#8B4513] shadow-sm ring-1 ring-inset ring-[#8B4513] hover:bg-[#8B4513] hover:text-white transition-colors">
                                  Ajouter une image
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleImageUpload}
                                  className="hidden"
                                />
                              </label>
                            </div>
                            <p className="mt-2 text-xs text-gray-500">
                              Vous pouvez ajouter vos images une par une ou sélectionner plusieurs à la fois
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Section Informations */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="space-y-6"
              >
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Informations du produit
                  </h3>
                  <div className="space-y-4">
                    {/* Nom du produit */}
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                        Nom du produit *
                      </label>
                      <input
                        type="text"
                        id="name"
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm py-2 px-3 border focus:border-[#8B4513] focus:ring focus:ring-[#8B4513] focus:ring-opacity-50"
                      />
                    </div>

                    {/* Prix */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="price" className="block text-sm font-medium text-gray-700">
                          Prix (FCFA) *
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <input
                            type="number"
                            id="price"
                            value={productPrice}
                            onChange={(e) => setProductPrice(e.target.value)}
                            required
                            min="0"
                            step="0.01"
                            className="block w-full rounded-md border-gray-300 pl-3 pr-12 py-2 border focus:border-[#8B4513] focus:ring focus:ring-[#8B4513] focus:ring-opacity-50"
                          />
                          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <span className="text-gray-500 sm:text-sm">FCFA</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="reduction" className="block text-sm font-medium text-gray-700">
                          Réduction (%)
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <input
                            type="number"
                            id="reduction"
                            value={reduction}
                            onChange={(e) => {
                              // Limiter la réduction à 100% maximum
                              const value = Math.min(100, Math.max(0, parseFloat(e.target.value) || 0));
                              setReduction(value.toString());
                            }}
                            min="0"
                            max="100"
                            className="block w-full rounded-md border-gray-300 pl-3 pr-12 py-2 border focus:border-[#8B4513] focus:ring focus:ring-[#8B4513] focus:ring-opacity-50"
                          />
                          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <span className="text-gray-500 sm:text-sm">%</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="discounted_price" className="block text-sm font-medium text-gray-700">
                          Prix réduit (FCFA)
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <input
                            type="number"
                            id="discounted_price"
                            value={discounted_price}
                            onChange={(e) => setDiscounted_price(e.target.value)}
                            min="0"
                            step="0.01"
                            className="block w-full rounded-md border-gray-300 pl-3 pr-12 py-2 border focus:border-[#8B4513] focus:ring focus:ring-[#8B4513] focus:ring-opacity-50"
                          />
                          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <span className="text-gray-500 sm:text-sm">FCFA</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                        Description
                      </label>
                      <textarea
                        id="description"
                        value={productDescription}
                        onChange={(e) => setProductDescription(e.target.value)}
                        rows={3}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm py-2 px-3 border focus:border-[#8B4513] focus:ring focus:ring-[#8B4513] focus:ring-opacity-50"
                      />
                    </div>

                    {/* Catégorie */}
                    <div>
                      <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                        Catégorie
                      </label>
                      <select
                        id="category"
                        value={productCategory}
                        onChange={handleCategoryChange}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm py-2 px-3 border focus:border-[#8B4513] focus:ring focus:ring-[#8B4513] focus:ring-opacity-50"
                      >
                        <option value="">Sélectionner une catégorie</option>
                        {categories?.map((category) => (
                          <option key={category._id} value={category._id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Sous-catégorie */}
                    <div>
                      <label htmlFor="subcategory" className="block text-sm font-medium text-gray-700">
                        Sous-catégorie
                      </label>
                      <select
                        id="subcategory"
                        value={productSubcategory}
                        onChange={(e) => setProductSubcategory(e.target.value)}
                        disabled={!productCategory}
                        className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm py-2 px-3 border focus:border-[#8B4513] focus:ring focus:ring-[#8B4513] focus:ring-opacity-50 ${
                          !productCategory ? 'bg-gray-100 cursor-not-allowed' : ''
                        }`}
                      >
                        <option value="">
                          {!productCategory 
                            ? "Sélectionnez d'abord une catégorie" 
                            : categories.find(cat => cat._id === productCategory)?.subcategories?.length === 0
                            ? "Aucune sous-catégorie disponible"
                            : "Sélectionner une sous-catégorie (optionnel)"
                          }
                        </option>
                        {categories.find(cat => cat._id === productCategory)?.subcategories?.map((subcategory) => (
                          <option key={subcategory._id} value={subcategory._id}>
                            {subcategory.name}
                          </option>
                        ))}
                      </select>
                      {!productCategory && (
                        <p className="mt-1 text-xs text-gray-500">
                          Choisissez une catégorie pour voir les sous-catégories disponibles
                        </p>
                      )}
                      {productCategory && categories.find(cat => cat._id === productCategory)?.subcategories?.length === 0 && (
                        <p className="mt-1 text-xs text-gray-500">
                          Cette catégorie n'a pas de sous-catégories
                        </p>
                      )}
                    </div>

                    {/* Date d'expiration */}
                    <div>
                      <label htmlFor="expiration" className="block text-sm font-medium text-gray-700">
                        Date d'expiration
                      </label>
                      <input
                        type="date"
                        id="expiration"
                        value={productExpiration}
                        onChange={(e) => setProductExpiration(e.target.value)}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm py-2 px-3 border focus:border-[#8B4513] focus:ring focus:ring-[#8B4513] focus:ring-opacity-50"
                      />
                    </div>

                    {/* Ventes flash */}
                    <div className="flex items-center mt-4">
                      <input
                        id="is_flash"
                        type="checkbox"
                        checked={isFlash}
                        onChange={(e) => setIsFlash(e.target.checked)}
                        className="h-4 w-4 text-[#8B4513] border-gray-300 rounded focus:ring-[#8B4513]"
                      />
                      <label htmlFor="is_flash" className="ml-2 block text-sm text-gray-700">
                        Inclure dans les ventes flash
                      </label>
                    </div>

                    {/* Statut du produit */}
                    <div>
                      <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                        Statut du produit
                      </label>
                      <select
                        id="status"
                        value={productStatus}
                        onChange={(e) => setProductStatus(e.target.value)}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm py-2 px-3 border focus:border-[#8B4513] focus:ring focus:ring-[#8B4513] focus:ring-opacity-50"
                      >
                        <option value="approved">Approuvé</option>
                        <option value="pending">En attente</option>
                        <option value="rejected">Rejeté</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Boutons d'action */}
                <div className="flex justify-end space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={toggleEditProduct}
                    className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#8B4513]"
                  >
                    Annuler
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2 py-2 px-4 bg-gradient-to-r from-[#8B4513] to-[#D2691E] border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:from-[#D2691E] hover:to-[#8B4513] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#8B4513] disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Enregistrement...
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        Enregistrer
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </form>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default EditProduct; 