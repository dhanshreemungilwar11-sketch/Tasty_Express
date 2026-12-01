import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu, X, ShoppingBag, UserCircle, LayoutDashboard } from "lucide-react";
import { brand } from "../data/menuData";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "Menu" },
  { to: "/dine-in", label: "Dine In" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar({ onOpenCart }) {
  const [open, setOpen] = useState(false);
  const { itemCount } = useCart();
  const { user, isAdmin } = useAuth();
  const firstName = user?.name.split(" ")[0];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" className="navbar-brand" onClick={() => setOpen(false)}>
          <img src={brand.logo} alt="" aria-hidden="true" />
          <span>{brand.name}</span>
        </NavLink>

        <nav className={`navbar-links ${open ? "is-open" : ""}`}>
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                "navbar-link" + (isActive ? " is-active" : "")
              }
              onClick={() => setOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
          {user && (
            <NavLink
              to="/orders"
              end
              className={({ isActive }) => "navbar-link" + (isActive ? " is-active" : "")}
              onClick={() => setOpen(false)}
            >
              My Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => "navbar-link navbar-link-admin" + (isActive ? " is-active" : "")}
              onClick={() => setOpen(false)}
            >
              <LayoutDashboard size={16} /> Admin
            </NavLink>
          )}
          <NavLink
            to="/account"
            className="navbar-link navbar-link-mobile-only"
            onClick={() => setOpen(false)}
          >
            {user ? "Account" : "Sign In"}
          </NavLink>
        </nav>

        <div className="navbar-actions">
          <NavLink
            to="/account"
            className={`icon-btn ${user ? "account-btn" : ""}`}
            aria-label={user ? `Your account (${user.name})` : "Sign in or sign up"}
          >
            <UserCircle size={22} strokeWidth={1.8} />
            {user && <span className="account-name-chip">{firstName}</span>}
          </NavLink>
          <button
            type="button"
            className="icon-btn cart-btn"
            aria-label={`Open cart, ${itemCount} item${itemCount === 1 ? "" : "s"}`}
            onClick={onOpenCart}
          >
            <ShoppingBag size={22} strokeWidth={1.8} />
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </button>
          <button
            type="button"
            className="icon-btn menu-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </header>
  );
}
