import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Banknote,
  Check,
  ChevronRight,
  Clock3,
  Coffee,
  MapPin,
  PackageCheck,
  ReceiptText,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from "lucide-react";
import {
  BackLink,
  EmptyState,
  ErrorMessage,
  Eyebrow,
  Modal,
  PreviewNote,
  Quantity,
} from "../components/UI";
import { useShop } from "../lib/store";
import {
  itemSizeLabel,
  money,
  message,
  photo,
  SIZE_LABEL,
  STATUS_LABEL,
  when,
} from "../lib/data";
import { isPreview, service } from "../lib/service";
export function StatusPill({ status }) {
  return (
    <span className={`status-pill ${status}`}>
      <i />
      {STATUS_LABEL[status]}
    </span>
  );
}
function Totals({ subtotal, fee, estimate = false }) {
  return (
    <dl className="totals">
      <div>
        <dt>Subtotal</dt>
        <dd>{money(subtotal)}</dd>
      </div>
      <div>
        <dt>Delivery</dt>
        <dd>{estimate ? "At checkout" : fee ? money(fee) : "Free"}</dd>
      </div>
      <div className="grand-total">
        <dt>{estimate ? "Cart total" : "Total"}</dt>
        <dd>{money(subtotal + fee)}</dd>
      </div>
    </dl>
  );
}
export function CartPage() {
  const { lines, update, subtotal, count, config, ready } = useShop();
  if (!ready) return <p className="loading-state">Opening your cart…</p>;
  if (!lines.length)
    return (
      <div className="shell inner-page">
        <BackLink />
        <EmptyState
          icon={ShoppingBag}
          title="A little room for coffee."
          text="Your cart is empty. Find a favourite brew or a fresh bake to get started."
        />
      </div>
    );
  return (
    <div className="shell inner-page">
      <BackLink />
      <div className="page-heading">
        <Eyebrow>Your coffee break</Eyebrow>
        <h1>
          Your cart<span className="red-dot">.</span>
        </h1>
        <p>
          {count} {count === 1 ? "item" : "items"}, made just for you.
        </p>
      </div>
      <div className="order-layout">
        <div className="cart-list">
          {lines.map((i) => (
            <article className="cart-row" key={`${i.productId}-${i.size}`}>
              <Link to={`/product/${i.productId}`} className="cart-row-photo">
                <img src={photo(i.product)} alt={i.product.name} />
              </Link>
              <div className="cart-row-title">
                <span className="tiny-label">{i.product.category}</span>
                <h3>
                  <Link to={`/product/${i.productId}`}>{i.product.name}</Link>
                </h3>
                <p>
                  {itemSizeLabel(i.product.category, i.size)} · {money(i.unit)}{" "}
                  each
                </p>
              </div>
              <Quantity
                value={i.qty}
                onChange={(n) => update(i.productId, i.size, n)}
                name={i.product.name}
              />
              <div className="cart-row-end">
                <strong>{money(i.total)}</strong>
                <button
                  aria-label={`Remove ${i.product.name}`}
                  onClick={() => update(i.productId, i.size, 0)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </article>
          ))}
          <Link to="/" className="text-link keep-browsing">
            Keep browsing
            <ArrowRight size={15} />
          </Link>
        </div>
        <aside className="summary-panel">
          <Eyebrow>The details</Eyebrow>
          <h2>Order summary</h2>
          <div className="delivery-progress">
            <Truck size={19} />
            <span>
              {subtotal >= config.freeDeliveryOverCents
                ? "Your order qualifies for free delivery."
                : `Add ${money(config.freeDeliveryOverCents - subtotal)} for free delivery.`}
            </span>
            <div>
              <i
                style={{
                  width: `${Math.min(100, (subtotal / config.freeDeliveryOverCents) * 100)}%`,
                }}
              />
            </div>
          </div>
          <Totals subtotal={subtotal} fee={0} estimate />
          <Link to="/checkout" className="button primary full">
            Continue to checkout
            <ArrowRight size={17} />
          </Link>
          <p className="summary-caption">
            <Banknote size={15} />
            Pay cash on delivery or pickup
          </p>
        </aside>
      </div>
    </div>
  );
}
export function CheckoutPage() {
  const { lines, subtotal, config, clear, user } = useShop();
  const navigate = useNavigate();
  const [type, setType] = useState("delivery"),
    [address, setAddress] = useState(""),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const fee =
    type === "delivery" && subtotal < config.freeDeliveryOverCents
      ? config.deliveryFeeCents
      : 0;
  if (!lines.length)
    return (
      <EmptyState
        icon={ShoppingBag}
        title="First, a little coffee."
        text="Add something from the menu before checking out."
      />
    );
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const order = await service.placeOrder({
        items: lines.map(({ productId, size, qty }) => ({
          productId,
          size,
          qty,
        })),
        address,
        note,
        deliveryType: type,
        paymentMethod: "cash",
      });
      clear();
      navigate(`/orders/${order.id}`, {
        replace: true,
        state: { justPlaced: true },
      });
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="shell inner-page">
      <BackLink to="/cart">Back to your cart</BackLink>
      <div className="page-heading">
        <Eyebrow>One last step</Eyebrow>
        <h1>
          Checkout<span className="red-dot">.</span>
        </h1>
        <p>Let’s get your coffee break sorted, {user?.name.split(" ")[0]}.</p>
      </div>
      <form className="order-layout" onSubmit={submit}>
        <div className="form-panel">
          <h2>How would you like it?</h2>
          <div
            className="fulfilment-options"
            role="group"
            aria-label="Order type"
          >
            <button
              type="button"
              className={type === "delivery" ? "active" : ""}
              aria-pressed={type === "delivery"}
              onClick={() => setType("delivery")}
            >
              <Truck size={21} />
              <strong>Delivery</strong>
              <span>To your doorstep</span>
            </button>
            <button
              type="button"
              className={type === "pickup" ? "active" : ""}
              aria-pressed={type === "pickup"}
              onClick={() => setType("pickup")}
            >
              <Store size={21} />
              <strong>Pickup</strong>
              <span>From the café</span>
            </button>
          </div>
          {type === "delivery" ? (
            <label className="field">
              Delivery address
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House number, street, area and PIN code"
                autoComplete="street-address"
                minLength={5}
                maxLength={300}
                required
                rows={3}
              />
            </label>
          ) : (
            <div className="info-note">
              <Clock3 size={19} />
              <span>
                Collect your order at the café counter. Pickup is always free.
              </span>
            </div>
          )}
          <label className="field">
            Note for the barista <span className="optional">Optional</span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Something we should know about your order?"
              maxLength={300}
              rows={2}
            />
          </label>
          <h3 className="form-subheading">Payment method</h3>
          <div className="payment-method">
            <Banknote size={23} />
            <div>
              <strong>Cash on {type}</strong>
              <span>No online payment required</span>
            </div>
            <Check size={18} />
          </div>
        </div>
        <aside className="summary-panel">
          <Eyebrow>Your selection</Eyebrow>
          <h2>Order summary</h2>
          <ul className="summary-items">
            {lines.map((i) => (
              <li key={`${i.productId}-${i.size}`}>
                <span>
                  {i.qty} × {i.product.name}
                  <small>{itemSizeLabel(i.product.category, i.size)}</small>
                </span>
                <strong>{money(i.total)}</strong>
              </li>
            ))}
          </ul>
          <Totals subtotal={subtotal} fee={fee} />
          <ErrorMessage error={error} />
          <button className="button primary full" disabled={busy}>
            {busy
              ? "Placing your order…"
              : `Place ${isPreview ? "preview " : ""}order`}
            <ArrowRight size={17} />
          </button>
          <PreviewNote checkout />
        </aside>
      </form>
    </div>
  );
}
export function OrdersPage() {
  const [orders, setOrders] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    const load = () =>
      service
        .orders()
        .then((o) => {
          if (live) {
            setOrders(o);
            setError("");
          }
        })
        .catch((e) => {
          if (live) setError(message(e));
        });
    load();
    const t = setInterval(() => {
      if (!document.hidden) load();
    }, 8000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, []);
  return (
    <div className="shell inner-page narrow-page">
      <BackLink />
      <div className="page-heading">
        <Eyebrow>Your coffee journal</Eyebrow>
        <h1>
          My orders<span className="red-dot">.</span>
        </h1>
        <p>Your recent coffee breaks, all in one place.</p>
      </div>
      <ErrorMessage error={error} />
      {!orders ? (
        !error && <p className="loading-state">Loading your orders…</p>
      ) : orders.length ? (
        <div className="history-list">
          {orders.map((o) => (
            <Link to={`/orders/${o.id}`} key={o.id} className="history-row">
              <span className="history-icon">
                <ReceiptText size={24} />
              </span>
              <div className="history-info">
                <h3>Order #{o.id}</h3>
                <span>
                  {when(o.createdAt)} ·{" "}
                  {o.deliveryType === "delivery" ? "Delivery" : "Pickup"}
                </span>
                <p>{o.items.map((i) => `${i.qty} × ${i.name}`).join(", ")}</p>
              </div>
              <div className="history-status">
                <strong>{money(o.totalCents)}</strong>
                <StatusPill status={o.status} />
              </div>
              <ChevronRight size={18} />
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Coffee}
          title="Your first cup awaits."
          text="Once you’ve placed an order, you’ll find your receipt and progress here."
        />
      )}
    </div>
  );
}
export function OrderPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null),
    [error, setError] = useState(""),
    [confirm, setConfirm] = useState(false),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    const load = () =>
      service
        .order(Number(id))
        .then((o) => {
          if (live) {
            setOrder(o);
            setError("");
          }
        })
        .catch((e) => {
          if (live) setError(message(e));
        });
    load();
    const t = setInterval(() => {
      if (!document.hidden) load();
    }, 8000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [id]);
  async function cancel() {
    if (!order || busy) return;
    setBusy(true);
    try {
      setOrder(await service.cancel(order.id));
      setConfirm(false);
    } catch (e) {
      setError(message(e));
      setConfirm(false);
    } finally {
      setBusy(false);
    }
  }
  if (!order)
    return (
      <div className="shell inner-page">
        <BackLink to="/orders">All orders</BackLink>
        <ErrorMessage error={error} />
        {!error && <div className="loading-state">Finding your order…</div>}
      </div>
    );
  const stages = ["placed", "preparing", "ready", "completed"],
    current = stages.indexOf(order.status);
  return (
    <div className="shell inner-page receipt-page">
      <BackLink to="/orders">All orders</BackLink>
      <div className="receipt-heading">
        <span className="empty-icon">
          <PackageCheck size={31} />
        </span>
        <Eyebrow>
          {isPreview ? "Your preview order" : "Your coffee break"}
        </Eyebrow>
        <h1>
          Order #{order.id}
          <span className="red-dot">.</span>
        </h1>
        <p>{when(order.createdAt)}</p>
        <StatusPill status={order.status} />
      </div>
      {order.status !== "cancelled" && (
        <ol className="status-track" aria-label="Order progress">
          {stages.map((s, i) => (
            <li
              key={s}
              className={i <= current ? "reached" : ""}
              aria-current={i === current ? "step" : undefined}
            >
              <span>{i < current ? <Check size={12} /> : i + 1}</span>
              {STATUS_LABEL[s]}
            </li>
          ))}
        </ol>
      )}
      <div className="receipt-body">
        <h2>Your order</h2>
        <ul className="summary-items">
          {order.items.map((i) => (
            <li key={i.id}>
              <span>
                {i.qty} × {i.name}
                <small>
                  {i.name.includes("Croissant") || i.name.includes("Muffin")
                    ? "Single serving"
                    : SIZE_LABEL[i.size]}
                </small>
              </span>
              <strong>{money(i.unitPriceCents * i.qty)}</strong>
            </li>
          ))}
        </ul>
        <Totals subtotal={order.subtotalCents} fee={order.deliveryFeeCents} />
        <div className="receipt-delivery">
          <MapPin size={19} />
          <div>
            <strong>
              {order.deliveryType === "delivery"
                ? "Delivery address"
                : "Pickup at the café counter"}
            </strong>
            <p>
              {order.address ||
                "Show your order number when you collect your order."}
            </p>
          </div>
        </div>
        {order.note && (
          <div className="barista-note">
            <strong>Note for the barista</strong>
            <p>{order.note}</p>
          </div>
        )}
        <p className="receipt-payment">
          <Banknote size={16} />
          Pay cash on {order.deliveryType}
        </p>
        <ErrorMessage error={error} />
        <PreviewNote checkout />
      </div>
      <div className="receipt-actions">
        <Link to="/" className="button secondary">
          Back to the menu
          <ArrowRight size={16} />
        </Link>
        {order.status === "placed" && (
          <button className="quiet-button" onClick={() => setConfirm(true)}>
            Cancel order
          </button>
        )}
      </div>
      {confirm && (
        <Modal
          label="Cancel your order?"
          onClose={() => !busy && setConfirm(false)}
        >
          <div className="confirm-content">
            <Eyebrow>Order #{order.id}</Eyebrow>
            <h2>Cancel this order?</h2>
            <p>
              Your order will be marked as cancelled. You can always place
              another order from the menu.
            </p>
            <div className="confirm-actions">
              <button
                className="button secondary"
                disabled={busy}
                onClick={() => setConfirm(false)}
              >
                Keep my order
              </button>
              <button
                className="button primary"
                disabled={busy}
                onClick={cancel}
              >
                {busy ? "Cancelling…" : "Cancel order"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
