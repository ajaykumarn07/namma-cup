import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { CONFIG, defaultSize, message, readSaved, save } from "./data";
import { service } from "./service";
const Context = createContext(null);
const CART = "namma.cart.v1";
function getCart() {
  const data = readSaved(CART, []);
  return Array.isArray(data)
    ? data.filter(
        (i) =>
          i &&
          Number.isInteger(i.productId) &&
          ["S", "M", "L"].includes(i.size) &&
          Number.isInteger(i.qty) &&
          i.qty >= 1 &&
          i.qty <= 20,
      )
    : [];
}
export function ShopProvider({ children }) {
  const [products, setProducts] = useState([]),
    [config, setConfig] = useState(CONFIG);
  const [user, setUser] = useState(null),
    [ready, setReady] = useState(false),
    [error, setError] = useState("");
  const [cart, setCart] = useState(getCart),
    [toast, setToast] = useState(null);
  const timer = useRef(undefined);
  const refresh = useCallback(async () => {
    const [p, c] = await Promise.all([service.menu(), service.config()]);
    setProducts(p);
    setConfig(c);
    setError("");
  }, []);
  useEffect(() => {
    let active = true;
    Promise.all([service.menu(), service.config(), service.me()])
      .then(([menu, settings, account]) => {
        if (!active) return;
        setProducts(menu);
        setConfig(settings);
        setUser(account);
      })
      .catch((e) => {
        if (active) setError(message(e));
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    Promise.resolve()
      .then(() => save(CART, cart))
      .catch(() =>
        setError(
          "Your browser could not save the cart. Keep this tab open while ordering.",
        ),
      );
  }, [cart]);
  useEffect(() => {
    const sync = (e) => {
      if (e.key === CART) setCart(getCart());
      if (e.key?.includes("session"))
        service
          .me()
          .then(setUser)
          .catch(() => setUser(null));
    };
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("storage", sync);
      clearTimeout(timer.current);
    };
  }, []);
  const notify = useCallback((text, link = false) => {
    clearTimeout(timer.current);
    setToast({ text, cart: link });
    timer.current = setTimeout(() => setToast(null), 4200);
  }, []);
  const add = (p, size = defaultSize(p), qty = 1) => {
    const current =
      cart.find((i) => i.productId === p.id && i.size === size)?.qty || 0;
    const next = Math.min(20, current + qty);
    if (next === current) {
      notify("You can add up to 20 of each item.");
      return;
    }
    setCart((c) => {
      const line = c.find((i) => i.productId === p.id && i.size === size);
      return line
        ? c.map((i) =>
            i === line ? { ...i, qty: Math.min(20, i.qty + qty) } : i,
          )
        : [...c, { productId: p.id, size, qty: Math.min(20, qty) }];
    });
    notify(`${p.name} added to your cart`, true);
  };
  const update = (id, size, qty) =>
    setCart((c) =>
      qty === 0
        ? c.filter((i) => !(i.productId === id && i.size === size))
        : c.map((i) =>
            i.productId === id && i.size === size
              ? { ...i, qty: Math.max(1, Math.min(20, qty)) }
              : i,
          ),
    );
  const lines = cart.flatMap((i) => {
    const product = products.find((p) => p.id === i.productId && p.available);
    if (!product) return [];
    const unit = product.priceCents + config.sizes[i.size];
    return [{ ...i, product, unit, total: unit * i.qty }];
  });
  return (
    <Context.Provider
      value={{
        products,
        config,
        user,
        setUser,
        ready,
        error,
        cart,
        lines,
        count: lines.reduce((n, i) => n + i.qty, 0),
        subtotal: lines.reduce((n, i) => n + i.total, 0),
        add,
        update,
        clear: () => setCart([]),
        toast,
        dismiss: () => setToast(null),
        notify,
        refresh,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useShop() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("Shop provider is required.");
  return ctx;
}
