import React from "react";
import { Link } from "react-router-dom";
import { isAuthenticated, clearSession } from "../utils/auth";

const Navbar = () => {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container">
        <Link className="navbar-brand" to="/">Smart Parking</Link>

        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            {isAuthenticated() ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link hover-effect" to="/sparepart">Spare Parts</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link hover-effect" to="/stockin">Stock In</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link hover-effect" to="/stockout">Stock Out</Link>
                </li>
                <li className="nav-item">
                  <button className="btn btn-danger" onClick={clearSession}>Logout</button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link hover-effect" to="/register">Register</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link hover-effect" to="/login">Login</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
