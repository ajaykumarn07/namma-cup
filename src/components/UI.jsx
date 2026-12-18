import { useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  X,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { isPreview } from "../lib/service";
export function Eyebrow({ children }) {
  return (
    <span className="eyebrow">
      <i />
      {children}
    </span>
  );
}
export function BackLink({ to = "/", children = "Back to the menu" }) {
  return (
    <Link to={to} className="back-link">
      <ArrowLeft size={16} />
      {children}
    </Link>
  );
}
export function EmptyState({
  icon: Icon,
  title,
  text,
  to = "/",
  action = "Explore the menu",
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon size={36} strokeWidth={1.4} />
      </span>
      <h2>{title}</h2>
      <p>{text}</p>
      <Link to={to} className="button primary">
        {action}
        <ArrowRight size={17} />
      </Link>
    </div>
  );
}
export function Quantity({ value, onChange, name = "quantity" }) {
  return (
    <div className="quantity">
      <button
        type="button"
        aria-label={`Decrease ${name}`}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={15} />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        aria-label={`Increase ${name}`}
        disabled={value >= 20}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={15} />
      </button>
    </div>
  );
}
export function Modal({ children, onClose, label, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    const focused = document.activeElement;
    d?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      d?.close();
      document.body.style.overflow = previous;
      focused?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`modal ${wide ? "modal-wide" : ""}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <button
        className="close-modal"
        onClick={onClose}
        aria-label="Close dialog"
      >
        <X size={19} />
      </button>
      {children}
    </dialog>
  );
}
export function PreviewNote({ checkout = false }) {
  return isPreview ? (
    <p className="preview-note">
      <ShieldCheck size={15} />
      {checkout
        ? "Preview order only. Saved on the temporary café server; no real café order is sent."
        : "Hosted preview · Accounts and orders are temporary."}
    </p>
  ) : null;
}
export function ErrorMessage({ error }) {
  return error ? (
    <p className="error-message" role="alert">
      {error}
    </p>
  ) : null;
}
