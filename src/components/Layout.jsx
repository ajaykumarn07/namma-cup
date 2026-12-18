import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Menu,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { Brand } from "./Brand";
import { useShop } from "../lib/store";
import { ErrorMessage } from "./UI";
export function Layout({ children }) {
  const { user, count, toast, dismiss, error } = useShop();
  const location = useLocation();
  const [menuKey, setMenuKey] = useState(null);
  const open = menuKey === location.key;
  const setOpen = (next) => setMenuKey(next ? location.key : null);
  const underlying = location.state?.background?.pathname || location.pathname;
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [underlying]);
  useEffect(() => {
    if (!open) return;
    const fn = (e) => {
      if (e.key === "Escape") setMenuKey(null);
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [open]);
  useEffect(() => {
    const section = location.pathname.split("/")[1];
    const labels = {
      story: "Our story",
      cart: "Your cart",
      login: "Sign in",
      register: "Create an account",
      orders: "My orders",
      checkout: "Checkout",
      account: "Your account",
      admin: "Café management",
      product: "The coffee counter",
    };
    document.title = section
      ? `${labels[section] || "Coffee house"} · Namma Cup`
      : "Namma Cup — Your neighbourhood coffee house";
  }, [location.pathname]);
  const navigation = (
    <>
      <NavLink to="/" end onClick={() => setOpen(false)}>
        Our menu
      </NavLink>
      <NavLink to="/story" onClick={() => setOpen(false)}>
        Our story
      </NavLink>
      <NavLink to="/orders" onClick={() => setOpen(false)}>
        My orders
      </NavLink>
      {user?.role === "admin" && <NavLink to="/admin">Manage café</NavLink>}
    </>
  );
  return (
    <div className="app">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <header className="site-header">
        <div className="shell header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation}
          </nav>
          <div className="header-actions">
            <Link
              className="account-link"
              to={user ? "/account" : "/login"}
              aria-label={user ? "Your account" : "Sign in"}
            >
              <UserRound size={18} />
              <span>{user ? user.name.split(" ")[0] : "Sign in"}</span>
            </Link>
            <span className="header-divider" />
            <Link className="cart-link" to="/cart">
              <ShoppingBag size={17} strokeWidth={1.8} />
              <span>Cart</span>
              <b>{count}</b>
            </Link>
            <button
              className="mobile-toggle"
              aria-label={open ? "Close navigation" : "Open navigation"}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <nav
            id="mobile-nav"
            className="mobile-nav"
            aria-label="Mobile navigation"
          >
            {navigation}
            <NavLink
              to={user ? "/account" : "/login"}
              onClick={() => setOpen(false)}
            >
              {user ? "My account" : "Sign in"}
            </NavLink>
          </nav>
        )}
      </header>
      <main id="main-content" className="main-content">
        <div className="shell">
          <ErrorMessage error={error} />
        </div>
        {children}
      </main>
      <footer className="site-footer">
        <div className="shell footer-content">
          <div>
            <Brand />
            <p>Your neighbourhood coffee house.</p>
          </div>
          <div className="footer-links">
            <Link to="/">Our menu</Link>
            <Link to="/story">Our story</Link>
            <Link to="/orders">My orders</Link>
          </div>
          <span className="copyright">
            © {new Date().getFullYear()} Namma Cup
          </span>
        </div>
      </footer>
      <div className="toast-region" aria-live="polite" aria-atomic="true">
        {toast && (
          <div className="toast">
            <span className="toast-check">
              <Check size={15} />
            </span>
            <span>{toast.text}</span>
            {toast.cart && (
              <Link to="/cart" onClick={dismiss}>
                View cart <ArrowRight size={14} />
              </Link>
            )}
            <button aria-label="Dismiss notification" onClick={dismiss}>
              <X size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
