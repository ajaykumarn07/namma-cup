import { useState } from "react";
import { useParams } from "react-router-dom";
import { Coffee, ShoppingBag, Star } from "lucide-react";
import { useShop } from "../lib/store";
import {
  categoryName,
  defaultSize,
  money,
  photo,
  SIZE_LABEL,
} from "../lib/data";
import { BackLink, EmptyState, Eyebrow, Quantity } from "../components/UI";
export function ProductPage({ onClose }) {
  const { id } = useParams(),
    { products, add, config, ready } = useShop();
  const p = products.find((item) => item.id === Number(id));
  const [selected, setSelected] = useState(null),
    [qty, setQty] = useState(1);
  if (!ready && !p)
    return <p className="loading-state">Preparing your selection…</p>;
  if (!p)
    return (
      <EmptyState
        icon={Coffee}
        title="Off the menu."
        text="This item isn’t available right now. There’s plenty more to discover."
      />
    );
  const size = selected || defaultSize(p),
    isBake = p.category === "Bakery";
  const panel = (
    <div className="product-detail">
      <div className="detail-photo">
        <img src={photo(p)} alt={p.name} />
        <span className="photo-caption">
          Namma Cup <i> / </i> The coffee counter
        </span>
      </div>
      <div className="detail-content">
        <Eyebrow>{categoryName(p.category)}</Eyebrow>
        <h1>{p.name}</h1>
        <span className="detail-rating">
          <Star size={14} fill="currentColor" />
          {p.rating.toFixed(1)} <span>· House menu</span>
        </span>
        <p className="detail-description">{p.description}</p>
        <div className="detail-divider" />
        {!isBake ? (
          <fieldset className="size-field">
            <legend>Choose your size</legend>
            <div className="size-options">
              {["S", "M", "L"].map((s) => (
                <button
                  type="button"
                  key={s}
                  className={size === s ? "chosen" : ""}
                  aria-pressed={size === s}
                  onClick={() => setSelected(s)}
                >
                  <Coffee size={s === "S" ? 18 : s === "M" ? 21 : 24} />
                  <strong>{SIZE_LABEL[s]}</strong>
                  <small>{money(p.priceCents + config.sizes[s])}</small>
                </button>
              ))}
            </div>
          </fieldset>
        ) : (
          <p className="single-serving">
            <strong>Single serving</strong>
            <span>{money(p.priceCents)}</span>
          </p>
        )}
        <div className="detail-quantity">
          <strong>Quantity</strong>
          <Quantity value={qty} onChange={setQty} />
        </div>
        <button
          className="button primary full"
          onClick={() => {
            add(p, size, qty);
            onClose?.();
          }}
        >
          <ShoppingBag size={17} />
          Add to cart{" "}
          <span className="button-price">
            {money((p.priceCents + config.sizes[size]) * qty)}
          </span>
        </button>
      </div>
    </div>
  );
  return onClose ? (
    panel
  ) : (
    <div className="shell inner-page">
      <BackLink />
      <div className="detail-standalone">{panel}</div>
    </div>
  );
}
