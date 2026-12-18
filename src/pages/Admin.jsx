import { useEffect, useState } from "react";
import { Check, Coffee, Pencil, Plus, Trash2 } from "lucide-react";
import { BackLink, ErrorMessage, Eyebrow, Modal } from "../components/UI";
import { money, message, photo, STATUS_LABEL, when } from "../lib/data";
import { request } from "../lib/service";
import { useShop } from "../lib/store";
import { StatusPill } from "./Orders";
const blank = {
  id: 0,
  name: "",
  subtitle: "",
  description: "",
  category: "Hot Coffee",
  art: "latte",
  priceCents: 15000,
  rating: 0,
  available: true,
};
export function AdminPage() {
  const [tab, setTab] = useState("orders"),
    [orders, setOrders] = useState([]),
    [products, setProducts] = useState([]),
    [arts, setArts] = useState([]),
    [editing, setEditing] = useState(null),
    [deleting, setDeleting] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [loaded, setLoaded] = useState(false);
  const { refresh, notify } = useShop();
  function load() {
    return Promise.all([
      request("/admin/orders"),
      request("/admin/products"),
    ]).then(([o, p]) => {
      setOrders(o.orders);
      setProducts(p.products);
      setArts(p.arts);
      setLoaded(true);
    });
  }
  useEffect(() => {
    load().catch((e) => setError(message(e)));
    const t = setInterval(() => {
      if (!document.hidden) load().catch((e) => setError(message(e)));
    }, 10000);
    return () => clearInterval(t);
  }, []);
  async function action(fn, success) {
    setBusy(true);
    setError("");
    try {
      await fn();
      await Promise.all([load(), refresh()]);
      setEditing(null);
      setDeleting(null);
      notify(success);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="shell inner-page narrow-page">
      <BackLink />
      <div className="page-heading">
        <Eyebrow>Behind the counter</Eyebrow>
        <h1>
          Café management<span className="red-dot">.</span>
        </h1>
      </div>
      <div className="admin-tabs">
        <button
          className={`category-tab ${tab === "orders" ? "selected" : ""}`}
          onClick={() => setTab("orders")}
        >
          Orders
        </button>
        <button
          className={`category-tab ${tab === "menu" ? "selected" : ""}`}
          onClick={() => setTab("menu")}
        >
          Menu items
        </button>
      </div>
      <ErrorMessage error={error} />
      {!loaded ? (
        <p className="loading-state">Loading the counter…</p>
      ) : tab === "orders" ? (
        <div className="admin-list">
          {!orders.length && (
            <div className="no-results">
              <Coffee />
              <h3>The counter is quiet.</h3>
              <p>New orders will appear here.</p>
            </div>
          )}
          {orders.map((o) => (
            <article className="admin-order" key={o.id}>
              <div className="row-between">
                <h3>
                  #{o.id} · {o.customer}
                </h3>
                <StatusPill status={o.status} />
              </div>
              <p>
                {when(o.createdAt)} · {o.deliveryType} · {money(o.totalCents)}
              </p>
              <p>
                {o.items
                  .map((i) => `${i.qty} × ${i.name} (${i.size})`)
                  .join(" · ")}
              </p>
              {o.address && <p>Deliver to: {o.address}</p>}
              {o.note && <p>Barista note: {o.note}</p>}
              <label className="field">
                Order status
                <select
                  value={o.status}
                  disabled={busy}
                  onChange={(e) =>
                    action(
                      () =>
                        request(`/admin/orders/${o.id}/status`, "PATCH", {
                          status: e.target.value,
                        }),
                      "Order status updated.",
                    )
                  }
                >
                  {Object.entries(STATUS_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </article>
          ))}
        </div>
      ) : (
        <>
          <button
            className="button primary"
            onClick={() => {
              setEditing({ ...blank });
              setError("");
            }}
          >
            <Plus size={16} />
            New menu item
          </button>
          <div className="admin-list">
            {products.map((p) => (
              <div className="admin-product" key={p.id}>
                <img src={photo(p)} alt="" />
                <div>
                  <h3>{p.name}</h3>
                  <p>
                    {p.category} · {money(p.priceCents)}
                    {!p.available && " · Hidden"}
                  </p>
                </div>
                <button
                  className="icon-button"
                  aria-label={`Edit ${p.name}`}
                  onClick={() => {
                    setEditing({ ...p });
                    setError("");
                  }}
                >
                  <Pencil size={17} />
                </button>
                <button
                  className="icon-button"
                  aria-label={`Delete ${p.name}`}
                  onClick={() => setDeleting(p)}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
      {editing && (
        <Modal
          label={editing.id ? "Edit menu item" : "New menu item"}
          onClose={() => !busy && setEditing(null)}
        >
          <form
            className="edit-form"
            onSubmit={(e) => {
              e.preventDefault();
              action(
                () =>
                  request(
                    `/admin/products${editing.id ? "/" + editing.id : ""}`,
                    editing.id ? "PUT" : "POST",
                    editing,
                  ),
                "Menu item saved.",
              );
            }}
          >
            <Eyebrow>The coffee counter</Eyebrow>
            <h2>{editing.id ? "Edit menu item" : "New menu item"}</h2>
            {["name", "subtitle", "description", "category"].map((k) => (
              <label className="field" key={k}>
                {k[0].toUpperCase() + k.slice(1)}
                <input
                  value={editing[k]}
                  required={k === "name" || k === "category"}
                  maxLength={
                    {
                      name: 80,
                      subtitle: 120,
                      description: 600,
                      category: 40,
                    }[k]
                  }
                  onChange={(e) =>
                    setEditing({ ...editing, [k]: e.target.value })
                  }
                />
              </label>
            ))}
            <div className="form-pair">
              <label className="field">
                Base price (₹)
                <input
                  type="number"
                  min="0"
                  max="1000"
                  step="0.01"
                  value={editing.priceCents / 100}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      priceCents: Math.round(Number(e.target.value) * 100),
                    })
                  }
                  required
                />
              </label>
              <label className="field">
                Photo style
                <select
                  value={editing.art}
                  onChange={(e) =>
                    setEditing({ ...editing, art: e.target.value })
                  }
                >
                  {arts.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="check-field">
              <input
                type="checkbox"
                checked={editing.available}
                onChange={(e) =>
                  setEditing({ ...editing, available: e.target.checked })
                }
              />
              Available on the menu
            </label>
            <ErrorMessage error={error} />
            <button className="button primary full" disabled={busy}>
              <Check size={16} />
              {busy ? "Saving…" : "Save item"}
            </button>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal
          label="Delete menu item"
          onClose={() => !busy && setDeleting(null)}
        >
          <div className="confirm-content">
            <h2>Remove {deleting.name}?</h2>
            <p>
              This removes the item from the menu. Past orders will keep their
              receipts.
            </p>
            <ErrorMessage error={error} />
            <div className="confirm-actions">
              <button
                className="button secondary"
                onClick={() => setDeleting(null)}
                disabled={busy}
              >
                Keep item
              </button>
              <button
                className="button primary"
                disabled={busy}
                onClick={() =>
                  action(
                    () => request(`/admin/products/${deleting.id}`, "DELETE"),
                    "Item removed from the menu.",
                  )
                }
              >
                Delete item
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
