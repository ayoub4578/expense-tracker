const API_URL = "http://localhost:3000/api/expenses";
const list = document.getElementById("expense-list");
const form = document.getElementById("expense-form");
const filterSelect = document.getElementById("filter-category");
const totalEl = document.getElementById("total");

let allExpenses = [];

async function loadExpenses() {
  const response = await fetch(API_URL);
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
    item.textContent = `${expense.date} - ${expense.title} (${expense.category}): $${expense.amount.toFixed(2)} `;

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteExpense(expense.id));

    item.appendChild(deleteBtn);
    list.appendChild(item);
  });

  const total = visible.reduce((sum, expense) => sum + expense.amount, 0);
  totalEl.textContent = `Total: $${total.toFixed(2)}`;
}

async function addExpense(event) {
  event.preventDefault();

  const newExpense = {
    title: document.getElementById("title").value,
    amount: Number(document.getElementById("amount").value),
    category: document.getElementById("category").value,
    date: document.getElementById("date").value,
  };

  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newExpense),
  });

  if (!response.ok) {
    alert("Could not save the expense");
    return;
  }

  form.reset();
  loadExpenses();
}

async function deleteExpense(id) {
  const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });

  if (!response.ok) {
    alert("Could not delete the expense");
    return;
  }

  loadExpenses();
}

form.addEventListener("submit", addExpense);
filterSelect.addEventListener("change", renderExpenses);
loadExpenses();