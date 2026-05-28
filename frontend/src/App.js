import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Register from "./pages/Register";
import Login from "./pages/Login";
import SparePart from "./pages/SparePart";
import StockIn from "./pages/StockIn";
import StockOut from "./pages/StockOut";

/* ================= PRIVATE ROUTE ================= */

function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");

  return token ? children : <Navigate to="/login" />;
}

/* ================= LAYOUT ================= */

function Layout() {
  const location = useLocation();

  // pages zitagaragaraho menu
  const hideMenu =
    location.pathname === "/login" ||
    location.pathname === "/register";

  return (
    <>
      {/* Navbar */}
      {!hideMenu && <Navbar />}

      {/* Routes */}
      <Routes>
        {/* Public Routes */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* Private Routes */}
        <Route
          path="/sparepart"
          element={
            <PrivateRoute>
              <SparePart />
            </PrivateRoute>
          }
        />

        <Route
          path="/stockin"
          element={
            <PrivateRoute>
              <StockIn />
            </PrivateRoute>
          }
        />

        <Route
          path="/stockout"
          element={
            <PrivateRoute>
              <StockOut />
            </PrivateRoute>
          }
        />

        {/* Default Route */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>

      {/* Footer */}
      {!hideMenu && <Footer />}
    </>
  );
}

/* ================= APP ================= */

function App() {
  return (
    <Router>
      <Layout />
    </Router>
  );
}

export default App;