import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  ArrowDownRight,
  ArrowRight,
  Bean,
  Check,
  Coffee,
  Croissant,
  CupSoda,
  Grid2X2,
  Leaf,
  PackageCheck,
  Plus,
  Search,
  Sparkles,
  Star,
  Store,
  Truck,
  X,
} from "lucide-react";
import { CoffeeSeal } from "../components/Brand";
import { BackLink, Eyebrow } from "../components/UI";
import { useShop } from "../lib/store";
import { categoryName, defaultSize, money, photo } from "../lib/data";
const icons = {
  "All items": Grid2X2,
  "Hot Coffee": Coffee,
  Iced: CupSoda,
  Tea: Leaf,
  Bakery: Croissant,
};
const order = [1, 7, 2, 11, 4, 10, 3, 8, 5, 9, 6, 12];
function ProductCard({ p, index }) {
  const { add, config } = useShop();
  const location = useLocation();
  const [added, setAdded] = useState(false);
  const t = useRef(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  return (
    <article className="product-card">
      <Link
        to={`/product/${p.id}`}
        state={{ background: location }}
        className="card-image-link"
        aria-label={`Customize ${p.name}`}
      >
        <img
          className="card-photo"
          src={photo(p)}
          alt={p.name}
          loading={index < 4 ? "eager" : "lazy"}
          width="640"
          height="426"
        />
        {p.id === 1 && (
          <span className="product-badge">
            <Sparkles size={11} fill="currentColor" />
            Bestseller
          </span>
        )}
        {p.id === 11 && (
          <span className="product-badge light">
            <Croissant size={12} />
            Fresh bake
          </span>
        )}
      </Link>
      <div className="card-details">
        <div className="card-kicker">
          <span>{categoryName(p.category)}</span>
          <span className="rating">
            <Star size={12} fill="currentColor" />
            {p.rating.toFixed(1)}
          </span>
        </div>
        <h3>
          <Link to={`/product/${p.id}`} state={{ background: location }}>
            {p.name}
          </Link>
        </h3>
        <p>{p.subtitle}</p>
        <div className="card-bottom">
          <strong>{money(p.priceCents + config.sizes[defaultSize(p)])}</strong>
          <button
            className={`add-button ${added ? "is-added" : ""}`}
            aria-label={`Add ${p.name} to cart`}
            onClick={() => {
              add(p);
              setAdded(true);
              clearTimeout(t.current);
              t.current = setTimeout(() => setAdded(false), 1400);
            }}
          >
            {added ? <Check size={16} /> : <Plus size={16} />}
            <span>{added ? "Added" : "Add"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
export function MenuPage() {
  const { products, config, ready } = useShop();
  const [params, setParams] = useSearchParams();
  const search = useRef(null);
  const menu = useRef(null);
  const query = params.get("q") || "",
    category = params.get("category") || "All items";
  const change = (key, value) => {
    const next = new URLSearchParams(params);
    if (value && value !== "All items") next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  useEffect(() => {
    const focusSearch = (e) => {
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(e.target?.tagName) &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);
  const cats = [
    "All items",
    ...new Set(products.filter((p) => p.available).map((p) => p.category)),
  ];
  const rank = (id) => (order.includes(id) ? order.indexOf(id) : 100 + id);
  const filtered = products
    .filter(
      (p) =>
        p.available &&
        (category === "All items" || p.category === category) &&
        `${p.name} ${p.subtitle} ${p.category}`
          .toLocaleLowerCase()
          .includes(query.trim().toLocaleLowerCase()),
    )
    .sort((a, b) => rank(a.id) - rank(b.id));
  return (
    <div className="shell storefront">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-photograph">
          <img
            src="/images/coffee-hero.webp"
            alt="A freshly poured rosetta latte in a ceramic cup on our forest-green coffee table"
            fetchPriority="high"
            width="1536"
            height="1024"
          />
        </div>
        <div className="hero-blend" />
        <div className="hero-copy">
          <Eyebrow>Your neighbourhood café</Eyebrow>
          <h1 id="hero-title">
            Good coffee.
            <br />
            <em>Better days.</em>
          </h1>
          <p>
            Specialty coffee and fresh bakes, made with care.
            <br className="desktop-break" /> Pick up your favourites or let us
            bring them to you.
          </p>
          <button
            className="button primary hero-cta"
            onClick={() =>
              menu.current?.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                  .matches
                  ? "instant"
                  : "smooth",
                block: "start",
              })
            }
          >
            Explore the menu
            <ArrowDownRight size={18} />
          </button>
        </div>
        <CoffeeSeal />
      </section>
      <div className="benefits">
        <div className="benefit">
          <Truck />
          <div>
            <strong>Free delivery</strong>
            <span>
              On orders {money(config.freeDeliveryOverCents)} and above
            </span>
          </div>
        </div>
        <div className="benefit">
          <Store />
          <div>
            <strong>Easy pickup</strong>
            <span>Order ahead, skip the wait</span>
          </div>
        </div>
        <div className="benefit">
          <Bean />
          <div>
            <strong>Freshly brewed</strong>
            <span>Made to order, every time</span>
          </div>
        </div>
      </div>
      <section
        id="menu"
        className="menu-section"
        ref={menu}
        aria-labelledby="menu-title"
      >
        <div className="menu-heading">
          <div>
            <Eyebrow>The coffee counter</Eyebrow>
            <h2 id="menu-title">
              On the menu<span className="red-dot">.</span>
            </h2>
          </div>
          <div className="menu-search">
            <Search size={18} />
            <input
              ref={search}
              type="search"
              placeholder="Search the menu..."
              aria-label="Search the menu"
              value={query}
              onChange={(e) => change("q", e.target.value)}
              maxLength={80}
            />
            {query ? (
              <button
                aria-label="Clear search"
                onClick={() => {
                  change("q", "");
                  search.current?.focus();
                }}
              >
                <X size={15} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
        </div>
        <div className="menu-toolbar">
          <div
            className="category-tabs"
            role="group"
            aria-label="Menu categories"
          >
            {cats.map((c) => {
              const Icon = icons[c] || Coffee;
              return (
                <button
                  className={`category-tab ${category === c ? "selected" : ""}`}
                  key={c}
                  aria-pressed={category === c}
                  onClick={() => change("category", c)}
                >
                  <Icon size={16} />
                  {categoryName(c)}
                </button>
              );
            })}
          </div>
          <span className="item-count" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "item" : "items"}
          </span>
        </div>
        {!ready && !products.length ? (
          <p className="loading-state">Preparing the menu…</p>
        ) : filtered.length ? (
          <div className="product-grid">
            {filtered.map((p, i) => (
              <ProductCard p={p} index={i} key={p.id} />
            ))}
          </div>
        ) : (
          <div className="no-results">
            <Search size={30} />
            <h3>No brews found.</h3>
            <p>
              {query
                ? `Nothing matches “${query}” in ${category === "All items" ? "our menu" : categoryName(category).toLowerCase()}.`
                : "There aren’t any items in this category."}
            </p>
            <button
              className="button secondary"
              onClick={() => setParams({}, { replace: true })}
            >
              Show all items
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </section>
      <div className="menu-end">
        <span />
        <Bean size={18} />
        <span />
      </div>
    </div>
  );
}
export function StoryPage() {
  return (
    <div className="shell inner-page story-page">
      <BackLink />
      <div className="story-hero">
        <div className="story-copy">
          <Eyebrow>Our story</Eyebrow>
          <h1>
            A cup to call
            <br />
            <em>your own.</em>
          </h1>
          <p className="story-lead">
            “Namma” means “our” in Kannada. And that’s the idea behind Namma
            Cup.
          </p>
          <p>
            A comforting morning ritual. A catch-up over cappuccinos. A quiet
            moment with a warm croissant. We believe the best coffee is the one
            that makes a little space in your day.
          </p>
          <Link to="/" className="button primary">
            Find your favourite
            <ArrowRight size={17} />
          </Link>
        </div>
        <div className="story-photo">
          <img
            src="/images/coffee-hero.webp"
            alt="Our signature coffee, poured with care"
          />
          <CoffeeSeal />
        </div>
      </div>
      <div className="story-values">
        {[
          {
            icon: Bean,
            title: "Coffee with character",
            text: "From a bold double ristretto to an 18-hour cold brew, every cup has its own personality.",
          },
          {
            icon: Croissant,
            title: "Something on the side",
            text: "Flaky butter croissants and blueberry muffins make a coffee break feel complete.",
          },
          {
            icon: PackageCheck,
            title: "Your coffee, your way",
            text: "Choose your size, leave a note for the barista, and order for pickup or delivery.",
          },
        ].map((v) => (
          <div key={v.title}>
            <v.icon size={26} />
            <h3>{v.title}</h3>
            <p>{v.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
