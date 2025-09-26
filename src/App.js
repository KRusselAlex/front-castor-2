import React, { useEffect } from "react";
import { BrowserRouter as Router, useRoutes, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Headers from "./components/Headers/Headers";
import Footer from "./components/Footer/Footer";
import routes from "./RoutesConfig";
import { useSelector, useDispatch } from "react-redux";
import { cartThunks } from "./store/cartSlice";
import useInactivityTimeout from "./Hooks/useInactivityTimeout";
import TimeoutModal from "./components/TimeoutModal";
import ExitConfirmationModal from "./components/ExitConfirmationModal";

const AppContent = () => {
  const { 
    showWarning, 
    timeLeft, 
    handleStayConnected,
    showExitModal,
    handleExit,
    handleCancelExit
  } = useInactivityTimeout();

  const userId = useSelector((state) => state.auth.user?._id);
  const authState = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    if (userId) {
      dispatch(cartThunks.fetchCart(userId));
    } else {
      // Nettoyer le panier local si l'utilisateur n'est pas connecté
      dispatch(cartThunks.clearCartAsync());
    }
  }, [userId, dispatch, authState]);

  useEffect(() => {
    const categoriesDropdown = document.querySelector(".categories-dropdown");
    if (categoriesDropdown) {
      const categoriesList = categoriesDropdown.querySelector("ul");

      categoriesDropdown.addEventListener("click", () => {
        categoriesList.classList.toggle("show");
      });
    }
  }, []);

  return (
    <>
      <ToastContainer />
      {showWarning && (
        <TimeoutModal
          timeLeft={timeLeft}
          onStayConnected={handleStayConnected}
        />
      )}
      <ExitConfirmationModal
        isOpen={showExitModal}
        onConfirm={handleExit}
        onCancel={handleCancelExit}
      />
      <AppRoutes />
    </>
  );
};

const AppRoutes = () => {
  const element = useRoutes(routes);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
    {!isAdminRoute ?  <Headers /> : <div className=""></div>}
      {element}
      {!isAdminRoute ? <Footer /> : <div className="h-[100px]"></div>}
    </>
  );
};

const App = () => {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <AppContent />
    </Router>
  );
};

export default App;
