const products = [
  { id: 1, name: "Wireless Headphones", category: "electronics", price: 2499, icon: "🎧" },
  { id: 2, name: "Smart Watch", category: "electronics", price: 3999, icon: "⌚" },
  { id: 3, name: "Casual Jacket", category: "fashion", price: 1899, icon: "🧥" },
  { id: 4, name: "Table Lamp", category: "home", price: 1299, icon: "💡" },
  { id: 5, name: "Coffee Mug", category: "home", price: 399, icon: "☕" },
  { id: 6, name: "Basmati Rice 5kg", category: "grocery", price: 699, icon: "🍚" },
];

const CURRENCY = new Intl.NumberFormat("en-IN");
const cart = JSON.parse(localStorage.getItem("anshu-cart") || "{}");

const grid = document.getElementById("product-grid");
const searchInput = document.getElementById("search");
const categoryFilter = document.getElementById("category-filter");
const sortBy = document.getElementById("sort-by");
const cartButton = document.getElementById("cart-button");
const cartDrawer = document.getElementById("cart-drawer");
const closeCart = document.getElementById("close-cart");
const clearCartButton = document.getElementById("clear-cart");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartQty = document.getElementById("cart-qty");
const cartTotal = document.getElementById("cart-total");

function persistCart() {
  localStorage.setItem("anshu-cart", JSON.stringify(cart));
}

function getFilteredProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const sort = sortBy.value;

  const filtered = products.filter((product) => {
    const matchesQuery = product.name.toLowerCase().includes(query);
    const matchesCategory = category === "all" || product.category === category;
    return matchesQuery && matchesCategory;
  });

  if (sort === "price-low") filtered.sort((a, b) => a.price - b.price);
  if (sort === "price-high") filtered.sort((a, b) => b.price - a.price);
  if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));

  return filtered;
}

function renderProducts() {
  const list = getFilteredProducts();
  if (!list.length) {
    grid.innerHTML = '<div class="empty-state"><h3>No products found</h3><p>Try changing filters or search text.</p></div>';
    return;
  }

  grid.innerHTML = list
    .map(
      (product) => `
      <article class="product-card">
        <div class="product-icon" aria-hidden="true">${product.icon}</div>
        <h3>${product.name}</h3>
        <p>Category: ${product.category}</p>
        <div class="price-row">
          <strong>₹${CURRENCY.format(product.price)}</strong>
          <button class="add-btn" data-id="${product.id}">Add</button>
        </div>
      </article>`
    )
    .join("");
}

function getCartLines() {
  return Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const product = products.find((item) => item.id === Number(id));
      return product ? { ...product, qty } : null;
    })
    .filter(Boolean);
}

function renderCart() {
  const lines = getCartLines();

  if (!lines.length) {
    cartItems.innerHTML = "<li>Cart is empty.</li>";
  } else {
    cartItems.innerHTML = lines
      .map(
        (item) => `
        <li>
          <div class="cart-line"><strong>${item.name}</strong><button class="remove-btn" data-remove="${item.id}">Remove</button></div>
          <div class="cart-line">
            <span>₹${CURRENCY.format(item.price)} × ${item.qty}</span>
            <div class="qty-controls">
              <button data-dec="${item.id}">−</button>
              <span>${item.qty}</span>
              <button data-inc="${item.id}">+</button>
            </div>
          </div>
        </li>`
      )
      .join("");
  }

  const totalQty = lines.reduce((sum, line) => sum + line.qty, 0);
  const totalPrice = lines.reduce((sum, line) => sum + line.price * line.qty, 0);

  cartCount.textContent = String(totalQty);
  cartQty.textContent = String(totalQty);
  cartTotal.textContent = CURRENCY.format(totalPrice);
  persistCart();
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
}

function decreaseQty(id) {
  if (!cart[id]) return;
  cart[id] -= 1;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}

function increaseQty(id) {
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
}

function removeLine(id) {
  delete cart[id];
  renderCart();
}

grid.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  if (!target.dataset.id) return;
  addToCart(target.dataset.id);
});

cartItems.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  if (target.dataset.dec) decreaseQty(target.dataset.dec);
  if (target.dataset.inc) increaseQty(target.dataset.inc);
  if (target.dataset.remove) removeLine(target.dataset.remove);
});

searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);
sortBy.addEventListener("change", renderProducts);

cartButton.addEventListener("click", () => {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
});

closeCart.addEventListener("click", () => {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
});

clearCartButton.addEventListener("click", () => {
  Object.keys(cart).forEach((id) => delete cart[id]);
  renderCart();
});

renderProducts();
renderCart();
