import React, { useState, useEffect } from "react";
import { UploadCloud, X, ArrowLeft, Save, Image as ImageIcon } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { fetchCategoriesAsync } from "../../../store/categorySlice";
import { createProductThunk } from "../../../store/productSlice";
import { toast } from "react-toastify";

// import {
//   Label,
//   Listbox,
//   ListboxButton,
//   ListboxOption,
//   ListboxOptions,
// } from "@headlessui/react";

const AddProduct = ({ toggleAddProduct, onProductAdded }) => {
  const dispatch = useDispatch();
  const { items: categories = [], status } = useSelector((state) => state.categories);
  const { loadingAllProducts: loading, error } = useSelector((state) => state.products);
  
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [discounted_price, setDiscounted_price] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productExpiration, setProductExpiration] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [productSubcategory, setProductSubcategory] = useState("");
  const [productImages, setProductImages] = useState([]); // Fichiers réels
  const [previewImages, setPreviewImages] = useState([]); // URLs de prévisualisation
  const [reduction, setReduction] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFlash, setIsFlash] = useState(false);
  const [productStatus, setProductStatus] = useState("approved");

  // Trouver la catégorie sélectionnée et ses sous-catégories populées
  const selectedCategory = categories.find(cat => cat._id === productCategory);
  const availableSubcategories = selectedCategory?.subcategories || [];
  
  //  upload  image
  const handleImageUpload = (event) => {
    const files = Array.from(event.target.files); // Obtenir les fichiers réels

    // Stocker les fichiers réels
    setProductImages((prevImages) => [...prevImages, ...files]);

    // Générer les URL pour la prévisualisation
    const newPreviewUrls = files.map((file) => URL.createObjectURL(file));
    setPreviewImages((prevUrls) => [...prevUrls, ...newPreviewUrls]);
  };

  // pour  retier   une   image
  const removeImage = (index) => {
    const newProductImages = [...productImages];
    newProductImages.splice(index, 1);
    setProductImages(newProductImages);
    
    const newPreviewImages = [...previewImages];
    newPreviewImages.splice(index, 1);
    setPreviewImages(newPreviewImages);
  };

  // retire   tout les  images
  const clearAllImages = () => {
    setProductImages([]);
    setPreviewImages([]);
  };

  // Gestion du changement de catégorie principale
  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;
    setProductCategory(categoryId);
    setProductSubcategory(""); // Réinitialiser la sous-catégorie lors du changement de catégorie
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Vérification des champs obligatoires
    if (!productName || !productPrice) {
      toast.error("Veuillez remplir les champs obligatoires (nom et prix)");
      setIsSubmitting(false);
      return;
    }

    try {
      // Préparer les données pour le thunk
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
        // S'assurer que le prix réduit est positif
        const discountedPriceValue = parseFloat(discounted_price);
        if (discountedPriceValue < 0) {
          toast.error("Le prix réduit ne peut pas être négatif");
          setIsSubmitting(false);
          return;
        }
        const discountedPriceInFrancs = Math.round(discountedPriceValue); // Prix en francs CFA
        productData.discounted_price = discountedPriceInFrancs;
      }

      await dispatch(createProductThunk({ productData, files: productImages })).unwrap();
      toast.success("Produit ajouté avec succès !");
      
      // Réinitialiser les champs
      setProductName("");
      setProductPrice("");
      setDiscounted_price("");
      setProductDescription("");
      setProductExpiration("");
      setProductCategory("");
      setProductSubcategory("");
      clearAllImages();
      
      toggleAddProduct();
      onProductAdded();
    } catch (error) {
      toast.error("Erreur lors de l'ajout du produit");
      console.error("Erreur lors de l'ajout du produit :", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    dispatch(fetchCategoriesAsync());
  }, [dispatch]);
  
  useEffect(() => {
    if (productPrice && reduction) {
      // Calcul du prix réduit : productPrice - (productPrice * reduction / 100)
      const calculatedDiscountedPrice =
        productPrice - (productPrice * reduction) / 100;
      // S'assurer que le prix réduit n'est jamais négatif
      const safeDiscountedPrice = Math.max(0, calculatedDiscountedPrice);
      setDiscounted_price(safeDiscountedPrice.toFixed(2)); // On arrondit à 2 décimales
    } else {
      setDiscounted_price("");
    }
  }, [productPrice, reduction]); // La fonction est appelée chaque fois que productPrice ou reduction change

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
                  onClick={toggleAddProduct}
                  className="p-2 rounded-lg bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white hover:opacity-90 transition-opacity"
                >
                  <ArrowLeft className="w-5 h-5" />
                </motion.button>
                <h2 className="text-xl font-bold bg-gradient-to-r from-[#8B4513] to-[#D2691E] inline-block text-transparent bg-clip-text">
                  Ajouter un nouveau produit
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
                        {productImages.length > 0 && (
                          <span className="text-sm font-normal text-gray-500 bg-white px-2 py-1 rounded-full border border-gray-200">
                            {productImages.length} image{productImages.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </h3>
                      {productImages.length > 0 && (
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

                    <div className="relative min-h-[200px] flex items-center justify-center">
                      <AnimatePresence>
                        {productImages.length > 0 ? (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="w-full"
                          >
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full mb-4">
                              {previewImages.map((image, index) => (
                                <motion.div
                                  key={index}
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.8 }}
                                  className="relative group aspect-square"
                                >
                                  <img
                                    src={image}
                                    alt={`Aperçu ${index + 1}`}
                                    className="w-full h-full object-cover rounded-lg shadow-md"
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
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nom du produit
                      </label>
                      <input
                        type="text"
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#8B4513] focus:border-transparent placeholder-gray-400"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Catégorie
                      </label>
                      <select
                        value={productCategory}
                        onChange={handleCategoryChange}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#8B4513] focus:border-transparent"
                        required
                      >
                        <option value="">Sélectionner une catégorie</option>
                        {categories?.map((category) => (
                          <option key={category._id} value={category._id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sous-catégorie
                      </label>
                      <select
                        value={productSubcategory}
                        onChange={(e) => setProductSubcategory(e.target.value)}
                        disabled={!productCategory}
                        className={`w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#8B4513] focus:border-transparent ${
                          !productCategory ? 'bg-gray-100 cursor-not-allowed' : ''
                        }`}
                      >
                        <option value="">
                          {!productCategory 
                            ? "Sélectionnez d'abord une catégorie" 
                            : availableSubcategories.length === 0
                            ? "Aucune sous-catégorie disponible"
                            : "Sélectionner une sous-catégorie (optionnel)"
                          }
                        </option>
                        {availableSubcategories?.map((subcategory) => (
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
                      {productCategory && availableSubcategories.length === 0 && (
                        <p className="mt-1 text-xs text-gray-500">
                          Cette catégorie n'a pas de sous-catégories
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Prix (FCFA)
                        </label>
                        <input
                          type="number"
                          value={productPrice}
                          onChange={(e) => setProductPrice(e.target.value)}
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#8B4513] focus:border-transparent placeholder-gray-400"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Réduction (%)
                        </label>
                        <input
                          type="number"
                          value={reduction}
                          onChange={(e) => {
                            // Limiter la réduction à 100% maximum
                            const value = Math.min(100, Math.max(0, parseFloat(e.target.value) || 0));
                            setReduction(value.toString());
                          }}
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#8B4513] focus:border-transparent placeholder-gray-400"
                          min="0"
                          max="100"
                        />
                      </div>
                    </div>

                    {discounted_price && (
                      <div className="bg-green-50 p-3 rounded-lg">
                        <p className="text-sm text-green-700">
                          Prix après réduction : {discounted_price} FCFA
                        </p>
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        value={productDescription}
                        onChange={(e) => setProductDescription(e.target.value)}
                        rows={4}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#8B4513] focus:border-transparent placeholder-gray-400"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Date d'expiration
                      </label>
                      <input
                        type="date"
                        value={productExpiration}
                        onChange={(e) => setProductExpiration(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#8B4513] focus:border-transparent"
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
                      <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                        Statut du produit
                      </label>
                      <select
                        id="status"
                        value={productStatus}
                        onChange={(e) => setProductStatus(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#8B4513] focus:border-transparent"
                      >
                        <option value="approved">Approuvé</option>
                        <option value="pending">En attente</option>
                        <option value="rejected">Rejeté</option>
                      </select>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-8 flex justify-end space-x-4"
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={toggleAddProduct}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isSubmitting}
                className="flex items-center px-4 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-lg hover:shadow-lg transition-all duration-300 disabled:opacity-50"
              >
                <Save className="w-5 h-5 mr-2" />
                {isSubmitting ? "Enregistrement..." : "Enregistrer le produit"}
              </motion.button>
            </motion.div>
          </form>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default AddProduct;
