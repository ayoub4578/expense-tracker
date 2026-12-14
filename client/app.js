const API_BASE = "http://localhost:3000/api";
const API_URL = `${API_BASE}/expenses`;

const authSection = document.getElementById("auth-section");
const appSection = document.getElementById("app-section");
const authForm = document.getElementById("auth-form");
const authEmail = document.getElementById("auth-email");
const authPassword = document.getElementById("auth-password");
const authMessage = document.getElementById("auth-message");
const registerBtn = document.getElementById("register-btn");
const logoutBtn = document.getElementById("logout-btn");

const list = document.getElementById("expense-list");
const form = document.getElementById("expense-form");
const filterSelect = document.getElementById("filter-category");
const totalEl = document.getElementById("total");
const submitBtn = form.querySelector("button[type='submit']");

let allExpenses = [];
let editingId = null;

// ---------- Token helpers ----------
function getToken() {
  return localStorage.getItem("token");
}

function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`,
  };
}

function showApp() {
  authSection.hidden = true;
  appSection.hidden = false;
  loadExpenses();
}

function showLogin() {
  authSection.hidden = false;
  appSection.hidden = true;
}

// ---------- Auth ----------
async function authRequest(path) {
  authMessage.textContent = "";

  const response = await fetch(`${API_BASE}/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: authEmail.value,
      password: authPassword.value,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    authMessage.textContent = data.error || "Something went wrong";
    return null;
  }

  return data;
}

async function login(event) {
  event.preventDefault();
  const data = await authRequest("login");
  if (data) {
    localStorage.setItem("token", data.token);
    authForm.reset();
    showApp();
  }
}

async function register() {
  const data = await authRequest("register");
  if (data) {
    authMessage.style.color = "#16a34a";
    authMessage.textContent = "Registered! Now click Login.";
  } else {
    authMessage.style.color = "#dc2626";
  }
}

function logout() {
  localStorage.removeItem("token");
  allExpenses = [];
  showLogin();
}

// ---------- Expenses ----------
async function loadExpenses() {
  const response = await fetch(API_URL, { headers: authHeaders() });

  if (response.status === 401) {
    logout();
    return;
  }

  allExpenses = await response.json();
  renderExpenses();
}

function renderExpenses() {
  const selected = filterSelect.value;
  const visible = selected
    ? allExpenses.filter((expense) => expense.category === selected)
    : allExpenses;

  list.innerHTML = "";

  visible.forEach((expense) => {
    const item = document.createElement("li");

    const text = document.createElement("span");
    text.textContent = `${expense.date} - ${expense.title} (${expense.category}): $${expense.amount.toFixed(2)}`;

    const buttons = document.createElement("div");

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "edit-btn";
    editBtn.addEventListener("click", () => startEdit(expense));

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteExpense(expense.id));

    buttons.append(editBtn, deleteBtn);
    item.append(text, buttons);
    list.appendChild(item);
  });

  const total = visible.reduce((sum, expense) => sum + expense.amount, 0);
  totalEl.textContent = `Total: $${total.toFixed(2)}`;
}

function startEdit(expense) {
  editingId = expense.id;
  document.getElementById("title").value = expense.title;
  document.getElementById("amount").value = expense.amount;
  document.getElementById("category").value = expense.category;
  document.getElementById("date").value = expense.date;
  submitBtn.textContent = "Save changes";
  form.scrollIntoView({ behavior: "smooth" });
}

async function saveExpense(event) {
  event.preventDefault();

  const expense = {
    title: document.getElementById("title").value,
    amount: Number(document.getElementById("amount").value),
    category: document.getElementById("category").value,
    date: document.getElementById("date").value,
  };

  const isEditing = editingId !== null;
  const url = isEditing ? `${API_URL}/${editingId}` : API_URL;

  const response = await fetch(url, {
    method: isEditing ? "PUT" : "POST",
    headers: authHeaders(),
    body: JSON.stringify(expense),
  });

  if (!response.ok) {
    alert("Could not save the expense");
    return;
  }

  editingId = null;
  submitBtn.textContent = "Add";
  form.reset();
  loadExpenses();
}

async function deleteExpense(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });

  if (!response.ok) {
    alert("Could not delete the expense");
    return;
  }

  loadExpenses();
}

// ---------- Start ----------
authForm.addEventListener("submit", login);
registerBtn.addEventListener("click", register);
logoutBtn.addEventListener("click", logout);
form.addEventListener("submit", saveExpense);
filterSelect.addEventListener("change", renderExpenses);

if (getToken()) {
  showApp();
} else {
  showLogin();
}