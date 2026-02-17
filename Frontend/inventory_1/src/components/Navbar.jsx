import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="logo" onClick={() => setMenuOpen(false)}>
          <span className="logo-icon">⚡</span>
          Stock<span className="logo-text-accent">Pulse</span>
        </Link>

        <button
          className={`hamburger ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`nav-links ${menuOpen ? "open" : ""}`}>
          <Link
            to="/"
            className={isActive("/") ? "active" : ""}
            onClick={() => setMenuOpen(false)}
          >
            📊 Dashboard
          </Link>
          <Link
            to="/items"
            className={isActive("/items") ? "active" : ""}
            onClick={() => setMenuOpen(false)}
          >
            📦 Inventory
          </Link>
          <Link
            to="/analytics"
            className={isActive("/analytics") ? "active" : ""}
            onClick={() => setMenuOpen(false)}
          >
            📈 Analytics
          </Link>
        </div>
      </div>
    </nav>
  );
}
