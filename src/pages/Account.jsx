import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Mail,
  ReceiptText,
  UserRound,
} from "lucide-react";
import { BackLink, ErrorMessage, Eyebrow, PreviewNote } from "../components/UI";
import { CoffeeSeal } from "../components/Brand";
import { useShop } from "../lib/store";
import { message } from "../lib/data";
import { service } from "../lib/service";
export function AuthPage({ mode }) {
  const register = mode === "register",
    navigate = useNavigate(),
    [params] = useSearchParams(),
    { user, setUser, notify } = useShop();
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [show, setShow] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const rawNext = params.get("next") || "/account";
  const next = /^\/(checkout|cart|orders(?:\/\d+)?|account|admin)$/.test(
    rawNext,
  )
    ? rawNext
    : "/account";
  if (user) return <Navigate to={next} replace />;
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const u = register
        ? await service.register(name, email, password)
        : await service.login(email, password);
      setUser(u);
      notify(
        register
          ? `Welcome to Namma Cup, ${u.name.split(" ")[0]}!`
          : `Welcome back, ${u.name.split(" ")[0]}!`,
      );
      navigate(next, { replace: true });
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="shell inner-page auth-page">
      <BackLink />
      <div className="auth-box">
        <div className="auth-art">
          <img
            src="/images/coffee-hero.webp"
            alt="A warm cup of coffee at Namma Cup"
          />
          <div />
          <CoffeeSeal />
          <h2>
            Your coffee.
            <br />
            <em>Your corner.</em>
          </h2>
        </div>
        <form className="auth-form" onSubmit={submit}>
          <Eyebrow>The Namma Cup community</Eyebrow>
          <h1>{register ? "Make yourself at home." : "Welcome back."}</h1>
          <p>
            {register
              ? "Create an account for easy ordering and a little everyday comfort."
              : next === "/checkout"
                ? "Sign in to complete your order. Your coffee is waiting."
                : "Sign in to order your favourites and follow your coffee from counter to cup."}
          </p>
          {register && (
            <label className="field">
              Your name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                placeholder="First and last name"
                maxLength={80}
                required
              />
            </label>
          )}
          <label className="field">
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              maxLength={200}
              required
            />
          </label>
          <label className="field">
            Password
            <span className="password-field">
              <input
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={register ? "new-password" : "current-password"}
                placeholder={
                  register ? "At least 8 characters" : "Enter your password"
                }
                minLength={register ? 8 : 1}
                maxLength={200}
                required
              />
              <button
                type="button"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>
          <ErrorMessage error={error} />
          <button className="button primary full" disabled={busy}>
            {busy ? "One moment…" : register ? "Create account" : "Sign in"}
            <ArrowRight size={17} />
          </button>
          <p className="auth-switch">
            {register ? "Already part of the café?" : "New to Namma Cup?"}{" "}
            <Link
              onClick={() => {
                setError("");
                setPassword("");
              }}
              to={`/${register ? "login" : "register"}?next=${encodeURIComponent(next)}`}
            >
              {register ? "Sign in" : "Create an account"}
            </Link>
          </p>
          <PreviewNote />
        </form>
      </div>
    </div>
  );
}
export function AccountPage() {
  const { user, setUser, notify } = useShop(),
    navigate = useNavigate();
  const [change, setChange] = useState(false),
    [current, setCurrent] = useState(""),
    [next, setNext] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function update(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await service.changePassword(current, next);
      setChange(false);
      setCurrent("");
      setNext("");
      notify("Your password has been updated.");
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function signOut() {
    setBusy(true);
    try {
      await service.logout();
      setUser(null);
      navigate("/");
      notify("You’re signed out. See you soon.");
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }
  return (
    <div className="shell inner-page account-page">
      <BackLink />
      <div className="page-heading">
        <Eyebrow>Your corner of the café</Eyebrow>
        <h1>
          My account<span className="red-dot">.</span>
        </h1>
      </div>
      <section className="account-panel">
        <div className="profile-block">
          <div className="avatar">{user?.name.slice(0, 1).toUpperCase()}</div>
          <div>
            <h2>{user?.name}</h2>
            <p>
              <Mail size={14} />
              {user?.email}
            </p>
          </div>
        </div>
        <Link to="/orders" className="setting-row">
          <ReceiptText />
          <span>
            My orders<small>View receipts and order progress</small>
          </span>
          <ChevronRight size={18} />
        </Link>
        <button
          className="setting-row"
          onClick={() => {
            setChange(!change);
            setError("");
          }}
          aria-expanded={change}
        >
          <KeyRound />
          <span>
            Change password<small>Update your account password</small>
          </span>
          <ChevronRight size={18} className={change ? "rotate" : ""} />
        </button>
        {change && (
          <form className="change-password" onSubmit={update}>
            <label className="field">
              Current password
              <input
                type="password"
                autoComplete="current-password"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
                required
                maxLength={200}
              />
            </label>
            <label className="field">
              New password
              <input
                type="password"
                autoComplete="new-password"
                value={next}
                onChange={(e) => setNext(e.target.value)}
                minLength={8}
                maxLength={200}
                placeholder="At least 8 characters"
                required
              />
            </label>
            <button className="button secondary" disabled={busy}>
              {busy ? "Updating…" : "Update password"}
            </button>
          </form>
        )}
        {user?.role === "admin" && (
          <Link to="/admin" className="setting-row">
            <UserRound />
            <span>Café management</span>
            <ChevronRight size={18} />
          </Link>
        )}
        <ErrorMessage error={error} />
        <button className="sign-out" onClick={signOut} disabled={busy}>
          <LogOut size={17} />
          Sign out
        </button>
        <PreviewNote />
      </section>
    </div>
  );
}
