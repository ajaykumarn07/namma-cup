export const CONFIG = {
  sizes: { S: 0, M: 2000, L: 4000 },
  deliveryFeeCents: 3000,
  freeDeliveryOverCents: 50000,
};
export const SIZE_LABEL = {
  S: "Small",
  M: "Regular",
  L: "Large",
};
export const STATUS_LABEL = {
  placed: "Order placed",
  preparing: "Being prepared",
  ready: "Ready",
  completed: "Completed",
  cancelled: "Cancelled",
};
const rows = [
  [
    "Caffè Mocha",
    "Espresso, chocolate, steamed milk",
    "Espresso with dark chocolate and silky steamed milk, finished with a light cocoa dust.",
    "Hot Coffee",
    "mocha",
    24000,
    4.8,
  ],
  [
    "Flat White",
    "Double ristretto, micro-foam",
    "Two ristretto shots under a thin layer of velvety micro-foam. Strong and smooth.",
    "Hot Coffee",
    "latte",
    20000,
    4.7,
  ],
  [
    "Espresso",
    "Single origin, double shot",
    "A concentrated double shot with a caramel crema. Rotating single-origin beans.",
    "Hot Coffee",
    "espresso",
    13000,
    4.6,
  ],
  [
    "Cappuccino",
    "Equal parts espresso, milk, foam",
    "Classic Italian balance of espresso, steamed milk and a thick cap of foam.",
    "Hot Coffee",
    "cappuccino",
    18000,
    4.7,
  ],
  [
    "Vanilla Latte",
    "Espresso, vanilla, steamed milk",
    "Smooth latte sweetened with house-made vanilla syrup.",
    "Hot Coffee",
    "latte",
    21000,
    4.5,
  ],
  [
    "Iced Americano",
    "Espresso over cold water and ice",
    "Clean, bright and refreshing. Two espresso shots over ice.",
    "Iced",
    "iced",
    15000,
    4.4,
  ],
  [
    "Cold Brew",
    "18-hour steeped, served over ice",
    "Slow-steeped for 18 hours. Low acidity, naturally sweet, very smooth.",
    "Iced",
    "iced",
    19000,
    4.8,
  ],
  [
    "Caramel Frappe",
    "Blended coffee, caramel, cream",
    "Blended iced coffee with caramel sauce and whipped cream.",
    "Iced",
    "frappe",
    24000,
    4.6,
  ],
  [
    "Masala Chai",
    "Spiced black tea with milk",
    "Black tea simmered with cardamom, ginger and cinnamon, then milk.",
    "Tea",
    "tea",
    10000,
    4.5,
  ],
  [
    "Matcha Latte",
    "Ceremonial matcha, steamed milk",
    "Stone-ground matcha whisked smooth and topped with steamed milk.",
    "Tea",
    "matcha",
    22000,
    4.4,
  ],
  [
    "Butter Croissant",
    "Baked every morning",
    "Flaky, laminated all-butter croissant. Best with a flat white.",
    "Bakery",
    "croissant",
    13000,
    4.7,
  ],
  [
    "Blueberry Muffin",
    "Fresh blueberries, crumb top",
    "Soft muffin packed with blueberries and a sugar crumb top.",
    "Bakery",
    "muffin",
    12000,
    4.3,
  ],
];
export const MENU = rows.map(
  (
    [name, subtitle, description, category, art, priceCents, rating],
    index,
  ) => ({
    id: index + 1,
    name,
    subtitle,
    description,
    category,
    art,
    priceCents,
    rating,
    available: true,
  }),
);
const pictures = {
  "Caffè Mocha": "mocha",
  "Cold Brew": "cold-brew",
  "Flat White": "flat-white",
  "Butter Croissant": "croissant",
  "Vanilla Latte": "vanilla-latte",
  "Iced Americano": "americano",
};
const fallback = {
  latte: "flat-white",
  mocha: "mocha",
  espresso: "espresso",
  cappuccino: "cappuccino",
  iced: "americano",
  frappe: "frappe",
  tea: "chai",
  matcha: "matcha",
  croissant: "croissant",
  muffin: "muffin",
};
export const photo = (p) =>
  `/images/${pictures[p.name] || fallback[p.art] || "flat-white"}.webp`;
export const defaultSize = (p) => (p.category === "Bakery" ? "S" : "M");
export const money = (paise) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 ? 2 : 0,
    minimumFractionDigits: paise % 100 ? 2 : 0,
  }).format(paise / 100);
export const when = (date) =>
  new Date(
    date.includes("T") ? date : date.replace(" ", "T") + "Z",
  ).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
export const categoryName = (s) =>
  ({
    "Hot Coffee": "Hot coffee",
    Iced: "Iced coffee",
    Tea: "Tea",
    Bakery: "Bakery",
  })[s] || s;
export const itemSizeLabel = (category, size) =>
  category === "Bakery" && size === "S" ? "Single serving" : SIZE_LABEL[size];
export function readSaved(key, fallbackValue) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallbackValue;
  } catch {
    return fallbackValue;
  }
}
export function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
export const message = (e) =>
  e instanceof Error ? e.message : "Something went wrong. Please try again.";
