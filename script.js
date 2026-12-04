const STORAGE_KEY = "energyflow-mobile-crm";
const PRODUCT_OPTIONS = [
  "Solar",
  "Heat pump",
  "Battery storage",
  "Wall box"
];

const state = loadState();

const statusText = document.getElementById("status-text");
const welcomeCopy = document.getElementById("welcome-copy");
const authScreen = document.getElementById("auth-screen");
const signInPanel = document.getElementById("sign-in-panel");
const createPanel = document.getElementById("create-panel");
const dashboardPanel = document.getElementById("dashboard-panel");
const inventoryBuilder = document.getElementById("inventory-builder");
const inventoryFields = document.getElementById("inventory-fields");
const inventoryEditor = document.getElementById("inventory-editor");
const profileSummary = document.getElementById("profile-summary");
const dashboardTitle = document.getElementById("dashboard-title");
const customerForm = document.getElementById("customer-form");
const customerProduct = document.getElementById("customer-product");
const customerList = document.getElementById("customer-list");
const customerEmptyState = document.getElementById("customer-empty-state");

const signInForm = document.getElementById("sign-in-form");
const createAccountForm = document.getElementById("create-account-form");
const inventoryForm = document.getElementById("inventory-form");

function loadState() {
  const fallback = { users: [], currentUserId: null };
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return fallback;
  }

  try {
    return { ...fallback, ...JSON.parse(saved) };
  } catch (error) {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function updateStatus(message) {
  statusText.textContent = message;
}

function getCurrentUser() {
  return state.users.find((user) => user.id === state.currentUserId) || null;
}

function normalizeProducts(products) {
  if (products.includes("All products")) {
    return [...PRODUCT_OPTIONS];
  }

  return products.filter((product) => PRODUCT_OPTIONS.includes(product));
}

function buildWelcomeMessage() {
  const activeUser = getCurrentUser();

  if (activeUser) {
    return `Welcome back ${activeUser.name} from ${activeUser.organisation}. Your inventory and customer database are ready.`;
  }

  return "Welcome to DIGI ClOOVER. Sign in if you are already registered, or create an account to set up your products, inventory availability, and customer database.";
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    updateStatus("Voice playback is not supported on this device, but the app is ready to use.");
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1;
  utterance.lang = "en-US";
  utterance.onstart = () => updateStatus("Playing welcome voice.");
  utterance.onend = () => updateStatus("Voice playback finished.");
  utterance.onerror = () =>
    updateStatus("Voice playback was interrupted. You can replay it anytime.");

  window.speechSynthesis.speak(utterance);
}

function tryWelcomeVoice() {
  const message = buildWelcomeMessage();
  welcomeCopy.textContent = message;

  window.setTimeout(() => {
    speak(message);
  }, 150);
}

function createInventoryTemplate(products, existingInventory = {}) {
  return products.reduce((inventory, product) => {
    const current = existingInventory[product] || { availability: "", timeline: "" };
    inventory[product] = {
      availability: current.availability || "",
      timeline: current.timeline || ""
    };
    return inventory;
  }, {});
}

function renderInventoryFields(container, inventory, mode) {
  const entries = Object.entries(inventory);

  if (entries.length === 0) {
    container.innerHTML = '<p class="helper-text">Select at least one product to continue.</p>';
    return;
  }

  container.innerHTML = entries
    .map(
      ([product, values]) => `
        <article class="field-card">
          <h3>${product}</h3>
          <label>
            <span>Current availability</span>
            <input
              type="text"
              name="${mode}-availability-${product}"
              value="${escapeHtml(values.availability)}"
              placeholder="In stock, low stock, out of stock"
              required
            />
          </label>
          <label>
            <span>Timeline for inventory</span>
            <input
              type="text"
              name="${mode}-timeline-${product}"
              value="${escapeHtml(values.timeline)}"
              placeholder="Available now, 2 weeks, next month"
              required
            />
          </label>
        </article>
      `
    )
    .join("");
}

function readInventoryFromForm(form, products, mode) {
  return products.reduce((inventory, product) => {
    inventory[product] = {
      availability: form.elements[`${mode}-availability-${product}`].value.trim(),
      timeline: form.elements[`${mode}-timeline-${product}`].value.trim()
    };
    return inventory;
  }, {});
}

function setView(view) {
  authScreen.classList.toggle("hidden", view !== "auth");
  signInPanel.classList.toggle("hidden", view !== "sign-in");
  createPanel.classList.toggle("hidden", view !== "create");
  dashboardPanel.classList.toggle("hidden", view !== "dashboard");
}

function renderProfile(user) {
  dashboardTitle.textContent = `Welcome, ${user.name}`;

  profileSummary.innerHTML = `
    <article class="summary-item">
      <strong>Name</strong>
      <span>${escapeHtml(user.name)}</span>
    </article>
    <article class="summary-item">
      <strong>Organisation</strong>
      <span>${escapeHtml(user.organisation)}</span>
    </article>
    <article class="summary-item">
      <strong>Products</strong>
      <span>${escapeHtml(user.products.join(", "))}</span>
    </article>
    <article class="summary-item">
      <strong>Customers</strong>
      <span>${user.customers.length}</span>
    </article>
  `;
}

function renderCustomerProductOptions(products) {
  customerProduct.innerHTML = products
    .map((product) => `<option value="${escapeHtml(product)}">${product}</option>`)
    .join("");
}

function renderCustomers(user) {
  if (!user.customers.length) {
    customerEmptyState.classList.remove("hidden");
    customerList.innerHTML = "";
    return;
  }

  customerEmptyState.classList.add("hidden");
  customerList.innerHTML = user.customers
    .map(
      (customer) => `
        <article class="customer-card">
          <div class="customer-header">
            <h3>${escapeHtml(customer.product)}</h3>
            <span class="token-badge">${escapeHtml(customer.tokenId)}</span>
          </div>
          <p class="customer-address">${escapeHtml(customer.address)}</p>
          <div class="customer-meta">
            <span><span class="meta-label">Interested in</span>${escapeHtml(customer.product)}</span>
          </div>
          <button class="danger-btn" type="button" data-delete-customer="${customer.tokenId}">
            Remove customer
          </button>
        </article>
      `
    )
    .join("");
}

function renderDashboard() {
  const user = getCurrentUser();

  if (!user) {
    setView("auth");
    updateStatus("Welcome. Choose how you want to continue.");
    return;
  }

  renderProfile(user);
  renderInventoryFields(inventoryEditor, user.inventory, "edit");
  renderCustomerProductOptions(user.products);
  renderCustomers(user);
  setView("dashboard");
  updateStatus("Dashboard loaded. Inventory remains editable anytime.");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function generateCustomerToken() {
  const randomPart = crypto.getRandomValues(new Uint32Array(1))[0]
    .toString(36)
    .slice(0, 6)
    .toUpperCase();

  return `CUST-${randomPart}`;
}

function findUserByCredentials(name, organisation) {
  return state.users.find(
    (user) =>
      user.name.toLowerCase() === name.toLowerCase() &&
      user.organisation.toLowerCase() === organisation.toLowerCase()
  );
}

function resetCreateFlow() {
  createAccountForm.reset();
  inventoryBuilder.classList.add("hidden");
  inventoryFields.innerHTML = "";
}

function syncInventoryBuilder() {
  const selectedProducts = normalizeProducts(
    Array.from(createAccountForm.querySelectorAll('input[name="products"]:checked')).map(
      (input) => input.value
    )
  );

  if (!selectedProducts.length) {
    inventoryBuilder.classList.add("hidden");
    inventoryFields.innerHTML = "";
    return;
  }

  const inventory = createInventoryTemplate(selectedProducts);
  renderInventoryFields(inventoryFields, inventory, "create");
  inventoryBuilder.classList.remove("hidden");
}

document.getElementById("replay-voice-btn").addEventListener("click", () => {
  speak(buildWelcomeMessage());
});

document.getElementById("show-sign-in-btn").addEventListener("click", () => {
  setView("sign-in");
  updateStatus("Sign in with your name and organisation.");
});

document.getElementById("show-create-btn").addEventListener("click", () => {
  setView("create");
  updateStatus("Create your account and choose your product portfolio.");
});

document.getElementById("cancel-sign-in-btn").addEventListener("click", () => {
  signInForm.reset();
  setView("auth");
  updateStatus("Welcome. Choose how you want to continue.");
});

document.getElementById("cancel-create-btn").addEventListener("click", () => {
  resetCreateFlow();
  setView("auth");
  updateStatus("Welcome. Choose how you want to continue.");
});

document.getElementById("sign-out-btn").addEventListener("click", () => {
  state.currentUserId = null;
  saveState();
  setView("auth");
  tryWelcomeVoice();
  updateStatus("Signed out. Another user can sign in or create an account.");
});

createAccountForm.addEventListener("change", (event) => {
  if (event.target.name === "products") {
    syncInventoryBuilder();
  }
});

signInForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = signInForm.elements.name.value.trim();
  const organisation = signInForm.elements.organisation.value.trim();
  const user = findUserByCredentials(name, organisation);

  if (!user) {
    updateStatus("No registered user matched those details on this device.");
    return;
  }

  state.currentUserId = user.id;
  saveState();
  renderDashboard();
  speak(`Welcome back ${user.name}. Your dashboard is ready.`);
});

createAccountForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = createAccountForm.elements.name.value.trim();
  const organisation = createAccountForm.elements.organisation.value.trim();
  const selectedProducts = normalizeProducts(
    Array.from(createAccountForm.querySelectorAll('input[name="products"]:checked')).map(
      (input) => input.value
    )
  );

  if (!selectedProducts.length) {
    updateStatus("Select at least one product before creating the account.");
    return;
  }

  const existingUser = findUserByCredentials(name, organisation);

  if (existingUser) {
    updateStatus("This user already exists on this device. Please sign in instead.");
    return;
  }

  const user = {
    id: `user-${Date.now()}`,
    name,
    organisation,
    products: selectedProducts,
    inventory: readInventoryFromForm(createAccountForm, selectedProducts, "create"),
    customers: []
  };

  state.users.push(user);
  state.currentUserId = user.id;
  saveState();
  resetCreateFlow();
  renderDashboard();
  speak(`Account created for ${user.name}. Inventory and customer database are now ready.`);
});

inventoryForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const user = getCurrentUser();

  if (!user) {
    return;
  }

  user.inventory = readInventoryFromForm(inventoryForm, user.products, "edit");
  saveState();
  renderDashboard();
  updateStatus("Inventory updated successfully.");
});

customerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const user = getCurrentUser();

  if (!user) {
    return;
  }

  const address = customerForm.elements.address.value.trim();
  const product = customerForm.elements.product.value;

  user.customers.unshift({
    tokenId: generateCustomerToken(),
    address,
    product
  });

  saveState();
  customerForm.reset();
  renderDashboard();
  updateStatus("Customer added to the database.");
});

customerList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-delete-customer]");

  if (!deleteButton) {
    return;
  }

  const user = getCurrentUser();

  if (!user) {
    return;
  }

  user.customers = user.customers.filter(
    (customer) => customer.tokenId !== deleteButton.dataset.deleteCustomer
  );

  saveState();
  renderDashboard();
  updateStatus("Customer removed from the database.");
});

if (getCurrentUser()) {
  renderDashboard();
} else {
  setView("auth");
}

tryWelcomeVoice();
