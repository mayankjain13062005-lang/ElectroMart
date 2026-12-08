
import { useEffect, useState } from "react";
import { fallbackProducts, API_BASE, money } from "./data";

const initialCart = JSON.parse(
  localStorage.getItem("electromart_cart") || "[]"
);

const initialUser = JSON.parse(
  localStorage.getItem("electromart_user") || "null"
);

const initialToken = localStorage.getItem("electromart_token") || "";

// API helper
async function api(path, options = {}, token = "") {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({
    message: "Unexpected server response"
  }));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export default function App() {
  const [products, setProducts] = useState(fallbackProducts);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const [cart, setCart] = useState(initialCart);
  const [token, setToken] = useState(initialToken);
  const [user, setUser] = useState(initialUser);

  const [modal, setModal] = useState("");
  const [accountMode, setAccountMode] = useState("login");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [checkoutForm, setCheckoutForm] = useState({
    name: initialUser?.name || "",
    email: initialUser?.email || "",
    address: ""
  });

  const [accountForm, setAccountForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  // Load products
  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await api("/products");

        if (Array.isArray(data) && data.length) {
          setProducts(data);
        }
      } catch (error) {
        console.warn("Using fallback products:", error.message);
      }
    }

    loadProducts();
  }, []);

  // Save cart
  useEffect(() => {
    localStorage.setItem("electromart_cart", JSON.stringify(cart));
  }, [cart]);

  // Cart count
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  // Product filtering
  const categories = [
    "All",
    ...new Set(products.map((product) => product.category))
  ];

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      category === "All" || product.category === category;

    const matchesSearch = (
      product.name + " " + product.category + " " + product.desc
    ).toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Cart total
  const total = cart.reduce((sum, item) => {
    const product = products.find(
      (p) => Number(p.id) === Number(item.id)
    );

    return sum + (product ? product.price * item.qty : 0);
  }, 0);

  // Add product
  function addCart(id) {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === id);

      if (existing) {
        return prev.map((item) =>
          item.id === id
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }

      return [...prev, { id, qty: 1 }];
    });
  }

  // Change quantity
  function changeQty(id, amount) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, qty: item.qty + amount }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  }

  // Authentication
  async function submitAccount(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const data = await api(
        `/auth/${accountMode}`,
        {
          method: "POST",
          body: JSON.stringify(accountForm)
        }
      );

      setToken(data.token);
      setUser(data.user);

      localStorage.setItem("electromart_token", data.token);
      localStorage.setItem(
        "electromart_user",
        JSON.stringify(data.user)
      );

      setModal("success");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    setToken("");
    setUser(null);

    localStorage.removeItem("electromart_token");
    localStorage.removeItem("electromart_user");

    setModal("");
  }

  // Checkout
  async function placeOrder(e) {
    e.preventDefault();

    if (!checkoutForm.name || !checkoutForm.email || !checkoutForm.address) {
      setMessage("Please complete all fields.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const order = await api(
        "/orders",
        {
          method: "POST",
          body: JSON.stringify({
            customer: {
              name: checkoutForm.name,
              email: checkoutForm.email,
              address: checkoutForm.address
            },
            items: cart.map((item) => ({
              productId: Number(item.id),
              quantity: item.qty
            }))
          })
        },
        token
      );

      setCart([]);
      setModal("orderSuccess");

      setMessage(
        `Order ID: ${order.orderId || order._id || "Created"}`
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  const openCheckout = () => {
    if (!cart.length) return;

    setCheckoutForm({
      name: user?.name || "",
      email: user?.email || "",
      address: ""
    });

    setMessage("");
    setModal("checkout");
  };

  return (
    <div className="min-h-screen">

      {/* Topbar */}
      <div className="bg-[#0c1423] text-center text-xs tracking-wide text-slate-300 py-2">
        WELCOME TO ELECTROMART · SMART TECH, EVERYDAY PRICES
      </div>

      {/* Navbar */}
      <header className="bg-[#101827] text-white px-5 py-4">
        <div className="max-w-[1180px] mx-auto flex flex-wrap items-center gap-5">

          <a href="#home" className="text-2xl font-black tracking-tight whitespace-nowrap">
            Electro<span className="text-cyan-400">Mart.</span>
          </a>

          <div className="flex flex-1 min-w-[190px] bg-white rounded-xl overflow-hidden">
            <input
              type="text"
              placeholder="Search phones, audio, accessories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-3 text-slate-900 outline-none"
            />

            <button className="bg-cyan-400 text-slate-900 px-5 font-bold">
              Search
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                setMessage("");
                setModal("account");
              }}
              className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3"
            >
              ♙ Account
            </button>

            <button
              onClick={() => setModal("cart")}
              className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3"
            >
              🛒 Cart ({cartCount})
            </button>
          </div>

        </div>
      </header>

      {/* Navigation links */}
      <nav className="bg-white border-b px-5 py-3 overflow-x-auto">
        <div className="max-w-[1180px] mx-auto flex gap-7 text-xs font-bold text-slate-600 whitespace-nowrap">
          <a href="#home">HOME</a>
          <a href="#products">SHOP ALL</a>
          <a href="#products" onClick={() => setCategory("Phones")}>SMARTPHONES</a>
          <a href="#products" onClick={() => setCategory("Audio")}>AUDIO</a>
          <a href="#products" onClick={() => setCategory("Wearables")}>WEARABLES</a>
          <a href="#footer">CONTACT</a>
        </div>
      </nav>

      <main id="home" className="max-w-[1180px] mx-auto px-5 py-6">

        {/* Hero */}
        <section className="bg-gradient-to-r from-[#111c32] via-[#173e68] to-[#126a83] rounded-3xl p-8 md:p-11 text-white grid md:grid-cols-[1.3fr_.7fr] items-center gap-5 overflow-hidden">

          <div>
            <p className="text-cyan-300 text-xs font-extrabold tracking-[2px] uppercase">
              Technology, made simple
            </p>

            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight my-4">
              Upgrade your<br /> everyday.
            </h1>

            <p className="text-blue-100 max-w-lg leading-relaxed mb-6">
              Discover smart devices, immersive audio and must-have
              tech essentials — all in one place.
            </p>

            <button
              onClick={() =>
                document.getElementById("products").scrollIntoView({
                  behavior: "smooth"
                })
              }
              className="bg-cyan-400 text-slate-900 rounded-xl px-5 py-3 font-bold"
            >
              Explore products →
            </button>
          </div>

          <div className="hidden md:block text-center text-[125px]">
            🎧
          </div>
        </section>

        {/* Benefits */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 my-5">

          {[
            ["🚚", "Free delivery", "On orders above ₹999"],
            ["🔒", "Secure shopping", "Demo checkout experience"],
            ["↩️", "Easy returns", "Simple return experience"],
            ["💬", "Customer support", "Here when you need us"]
          ].map(([icon, title, desc]) => (
            <div
              key={title}
              className="bg-white border rounded-2xl p-4 flex items-center gap-3"
            >
              <span className="text-2xl">{icon}</span>
              <div>
                <b className="block text-sm">{title}</b>
                <small className="text-slate-500">{desc}</small>
              </div>
            </div>
          ))}

        </section>

        {/* Products heading */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 my-8">

          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              Find your next favourite
            </h2>

            <p className="text-slate-500 text-sm mt-1">
              Hand-picked tech for work, play and everything between.
            </p>
          </div>

          {/* Category filters */}
          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-bold border ${
                  category === cat
                    ? "bg-[#101827] text-white"
                    : "bg-white text-slate-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

        </section>

        {/* Product Cards */}
        <section
          id="products"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4"
        >

          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <article
                key={product.id}
                className="bg-white border rounded-2xl p-3 md:p-4 hover:-translate-y-1 hover:shadow-xl transition flex flex-col"
              >

                <div className="h-28 md:h-36 rounded-xl bg-gradient-to-br from-blue-50 to-slate-50 grid place-items-center text-5xl md:text-6xl relative">
                  <span className="absolute top-2 left-2 bg-green-100 text-green-800 text-[9px] md:text-[10px] px-2 py-1 rounded-md font-extrabold">
                    {product.tag || "FEATURED"}
                  </span>

                  {product.emoji || "📦"}
                </div>

                <h3 className="font-bold text-sm mt-3">
                  {product.name}
                </h3>

                <p className="text-amber-600 text-xs mt-1">
                  ★ {product.rating || "4.5"}
                  <span className="text-slate-400">
                    {" "}· Customer rating
                  </span>
                </p>

                <p className="text-slate-500 text-xs leading-relaxed my-2 flex-1">
                  {product.desc || "Quality tech for everyday use."}
                </p>

                <div className="flex items-center gap-2 mb-3">
                  <span className="font-black text-lg">
                    {money(product.price)}
                  </span>

                  {product.old && (
                    <span className="text-slate-400 text-xs line-through">
                      {money(product.old)}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => addCart(product.id)}
                  className="w-full bg-[#101827] hover:bg-blue-600 text-white rounded-xl py-3 text-sm font-bold transition"
                >
                  ＋ Add to cart
                </button>

              </article>
            ))
          ) : (
            <p className="col-span-full text-center py-10 text-slate-500">
              No products found. Try another search.
            </p>
          )}

        </section>

        {/* Banner */}
        <section className="my-7 bg-[#e8f7fb] border border-cyan-100 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="font-extrabold text-lg">
              Good tech. Better everyday.
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Build your setup with reliable essentials and thoughtful design.
            </p>
          </div>

          <button
            onClick={() => {
              setCategory("All");
              document.getElementById("products").scrollIntoView({
                behavior: "smooth"
              });
            }}
            className="bg-white text-slate-900 rounded-xl px-5 py-3 font-bold"
          >
            Shop all
          </button>
        </section>

      </main>

      {/* Footer */}
      <footer id="footer" className="bg-[#0c1423] text-slate-300 px-5 py-9">
        <div className="max-w-[1180px] mx-auto grid md:grid-cols-3 gap-7">

          <div>
            <div className="text-2xl font-black">
              Electro<span className="text-cyan-400">Mart.</span>
            </div>
            <p className="text-xs text-slate-400 mt-3 max-w-sm leading-relaxed">
              A student e-commerce project with a Node.js backend and database-ready API.
            </p>
          </div>

          <div>
            <b>Explore</b>
            <p className="text-xs text-slate-400 mt-3">
              Products · Cart · Account demo
            </p>
          </div>

          <div>
            <b>Student project</b>
            <p className="text-xs text-slate-400 mt-3">
              Orders are recorded by the backend demo. No real payment gateway is connected.
            </p>
          </div>

        </div>
      </footer>

      {/* Modal */}
      {modal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal("");
          }}
          className="fixed inset-0 bg-[#07111dcc] z-50 flex items-center justify-center p-4"
        >

          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[85vh] overflow-y-auto">

            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-extrabold">
                {modal === "cart" && "Your cart"}
                {modal === "account" && "Your account"}
                {modal === "checkout" && "Checkout"}
                {modal === "success" && "Account ready"}
                {modal === "orderSuccess" && "Order saved"}
              </h2>

              <button
                onClick={() => setModal("")}
                className="bg-slate-100 rounded-lg px-3 py-2"
              >
                ✕
              </button>
            </div>

            {/* Cart */}
            {modal === "cart" && (
              cart.length ? (
                <>
                  {cart.map((item) => {
                    const product = products.find(
                      (p) => Number(p.id) === Number(item.id)
                    );

                    if (!product) return null;

                    return (
                      <div key={item.id} className="flex justify-between gap-3 py-4 border-b text-sm">

                        <div>
                          <b>{product.name}</b>
                          <p className="text-slate-500 mt-1">
                            {money(product.price)} × {item.qty}
                          </p>
                        </div>

                        <div className="text-right">
                          <b>{money(product.price * item.qty)}</b>

                          <div className="flex gap-2 mt-2">
                            <button
                              onClick={() => changeQty(item.id, -1)}
                              className="bg-red-100 text-red-700 px-3 py-1 rounded-lg"
                            >
                              −
                            </button>

                            <button
                              onClick={() => changeQty(item.id, 1)}
                              className="bg-slate-100 px-3 py-1 rounded-lg"
                            >
                              +
                            </button>
                          </div>
                        </div>

                      </div>
                    );
                  })}

                  <div className="flex justify-between text-xl font-black my-5">
                    <span>Total</span>
                    <span>{money(total)}</span>
                  </div>

                  <button
                    onClick={openCheckout}
                    className="w-full bg-cyan-400 text-slate-900 rounded-xl py-3 font-bold"
                  >
                    Continue to checkout →
                  </button>

                  <p className="text-xs text-slate-500 mt-3">
                    Student demo: no payment gateway connected.
                  </p>
                </>
              ) : (
                <p className="text-slate-500 py-5">
                  Your cart is empty. Add a product to get started.
                </p>
              )
            )}

            {/* Account */}
            {modal === "account" && (
              user ? (
                <>
                  <p>Signed in as <b>{user.name}</b></p>
                  <p className="text-slate-500 my-2">{user.email}</p>

                  <button
                    onClick={logout}
                    className="w-full bg-slate-900 text-white rounded-xl py-3 mt-4"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <div className="flex gap-2 mb-5">
                    <button
                      onClick={() => {
                        setAccountMode("login");
                        setMessage("");
                      }}
                      className={`flex-1 rounded-xl py-2 font-bold ${accountMode === "login" ? "bg-slate-900 text-white" : "bg-slate-100"}`}
                    >
                      Sign in
                    </button>

                    <button
                      onClick={() => {
                        setAccountMode("signup");
                        setMessage("");
                      }}
                      className={`flex-1 rounded-xl py-2 font-bold ${accountMode === "signup" ? "bg-slate-900 text-white" : "bg-slate-100"}`}
                    >
                      Create account
                    </button>
                  </div>

                  <form onSubmit={submitAccount} className="space-y-4">

                    {accountMode === "signup" && (
                      <input
                        required
                        placeholder="Your name"
                        value={accountForm.name}
                        onChange={(e) => setAccountForm({
                          ...accountForm,
                          name: e.target.value
                        })}
                        className="w-full border rounded-xl p-3"
                      />
                    )}

                    <input
                      required
                      type="email"
                      placeholder="Email address"
                      value={accountForm.email}
                      onChange={(e) => setAccountForm({
                        ...accountForm,
                        email: e.target.value
                      })}
                      className="w-full border rounded-xl p-3"
                    />

                    <input
                      required
                      type="password"
                      minLength={8}
                      placeholder="Password (at least 8 characters)"
                      value={accountForm.password}
                      onChange={(e) => setAccountForm({
                        ...accountForm,
                        password: e.target.value
                      })}
                      className="w-full border rounded-xl p-3"
                    />

                    <button
                      disabled={loading}
                      className="w-full bg-cyan-400 text-slate-900 rounded-xl py-3 font-bold disabled:opacity-50"
                    >
                      {loading ? "Please wait..." : accountMode === "signup" ? "Create account" : "Sign in"}
                    </button>

                  </form>

                  <p className="text-xs text-slate-500 mt-3">
                    Use a demo password only. This is a student project.
                  </p>
                </>
              )
            )}

            {/* Checkout */}
            {modal === "checkout" && (
              <form onSubmit={placeOrder} className="space-y-4">

                {user && (
                  <p className="text-sm text-slate-600">
                    Signed in as <b>{user.name}</b>
                  </p>
                )}

                <input
                  required
                  placeholder="Full name"
                  value={checkoutForm.name}
                  onChange={(e) => setCheckoutForm({
                    ...checkoutForm,
                    name: e.target.value
                  })}
                  className="w-full border rounded-xl p-3"
                />

                <input
                  required
                  type="email"
                  placeholder="Email"
                  value={checkoutForm.email}
                  onChange={(e) => setCheckoutForm({
                    ...checkoutForm,
                    email: e.target.value
                  })}
                  className="w-full border rounded-xl p-3"
                />

                <input
                  required
                  placeholder="Delivery address"
                  value={checkoutForm.address}
                  onChange={(e) => setCheckoutForm({
                    ...checkoutForm,
                    address: e.target.value
                  })}
                  className="w-full border rounded-xl p-3"
                />

                <div className="bg-orange-50 text-orange-800 rounded-xl p-3 text-xs leading-relaxed">
                  This student project records an order in the backend. It does not collect payment or arrange real delivery.
                </div>

                <div className="flex justify-between text-xl font-black">
                  <span>Order total</span>
                  <span>{money(total)}</span>
                </div>

                <button
                  disabled={loading}
                  className="w-full bg-cyan-400 text-slate-900 rounded-xl py-3 font-bold disabled:opacity-50"
                >
                  {loading ? "Saving order..." : "Place demo order"}
                </button>

              </form>
            )}

            {/* Account success */}
            {modal === "success" && (
              <>
                <p className="my-5">
                  Welcome, <b>{user?.name}</b>! You are signed in.
                </p>
                <button
                  onClick={() => setModal("")}
                  className="w-full bg-cyan-400 rounded-xl py-3 font-bold"
                >
                  Continue shopping
                </button>
              </>
            )}

            {/* Order success */}
            {modal === "orderSuccess" && (
              <>
                <p className="my-4">
                  Thank you, <b>{checkoutForm.name}</b>! Your order was saved by the backend.
                </p>

                <p className="text-sm text-slate-600">{message}</p>

                <p className="text-xs text-slate-500 mt-3">
                  No real payment or delivery was made.
                </p>

                <button
                  onClick={() => setModal("")}
                  className="w-full bg-cyan-400 rounded-xl py-3 font-bold mt-5"
                >
                  Continue shopping
                </button>
              </>
            )}

            {message && modal !== "orderSuccess" && (
              <p className="mt-4 text-sm text-red-600">
                {message}
              </p>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
