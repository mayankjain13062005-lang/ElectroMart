
export const fallbackProducts = [
  {
    id: 1,
    name: "SonicWave Headphones",
    category: "Audio",
    price: 2499,
    old: 3499,
    rating: "4.8",
    tag: "BESTSELLER",
    emoji: "🎧",
    desc: "Immersive sound with cushioned comfort."
  },
  {
    id: 2,
    name: "Pulse Smartwatch",
    category: "Wearables",
    price: 3299,
    old: 4299,
    rating: "4.6",
    tag: "TRENDING",
    emoji: "⌚",
    desc: "Fitness tracking meets everyday style."
  },
  {
    id: 3,
    name: "Nova X Smartphone",
    category: "Phones",
    price: 18999,
    old: 21999,
    rating: "4.7",
    tag: "POPULAR",
    emoji: "📱",
    desc: "Brilliant display and all-day performance."
  },
  {
    id: 4,
    name: "Boom Mini Speaker",
    category: "Audio",
    price: 1799,
    old: 2499,
    rating: "4.5",
    tag: "DEAL",
    emoji: "🔊",
    desc: "Big sound in a compact design."
  },
  {
    id: 5,
    name: "AirLite Laptop",
    category: "Computers",
    price: 54999,
    old: 61999,
    rating: "4.9",
    tag: "TOP RATED",
    emoji: "💻",
    desc: "Powerful everyday productivity companion."
  },
  {
    id: 6,
    name: "SnapPro Camera",
    category: "Cameras",
    price: 28999,
    old: 32999,
    rating: "4.6",
    tag: "NEW",
    emoji: "📷",
    desc: "Capture moments with crisp detail."
  },
  {
    id: 7,
    name: "Type-C Fast Charger",
    category: "Accessories",
    price: 899,
    old: 1299,
    rating: "4.4",
    tag: "VALUE",
    emoji: "🔌",
    desc: "Compact charging for compatible devices."
  },
  {
    id: 8,
    name: "Studio Wireless Buds",
    category: "Audio",
    price: 2199,
    old: 2999,
    rating: "4.7",
    tag: "POPULAR",
    emoji: "🎶",
    desc: "Pocket-sized audio for life on the go."
  }
];

export const API_BASE = "https://electromart-backend-wplo.onrender.com/api";

export const money = (amount) =>
  "₹" + Number(amount).toLocaleString("en-IN");
