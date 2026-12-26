// Key used to store and retrieve transactions in Local Storage
const STORAGE_KEY = "expenseTrackerTransactions";

// Select existing DOM elements from index.html
const totalBalanceEl = document.getElementById("total-balance");
const totalIncomeEl = document.getElementById("total-income");
const totalExpensesEl = document.getElementById("total-expenses");

const transactionForm = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeSelect = document.getElementById("type");
const transactionList = document.getElementById("transaction-list");

// Application state: array of transaction objects
let transactions = loadTransactions();

/**
 * Load saved transactions from browser Local Storage.
 * Returns an empty array if nothing is saved or if stored data is invalid.
 */
function loadTransactions() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (!savedData) {
      return [];
    }
    const parsedData = JSON.parse(savedData);
    if (!Array.isArray(parsedData)) {
      return [];
    }
    return parsedData.filter(
      (item) =>
        item &&
        typeof item.description === "string" &&
        typeof item.amount === "number" &&
        Number.isFinite(item.amount) &&
        item.amount > 0 &&
        (item.type === "income" || item.type === "expense")
    );
  } catch (error) {
    console.error("Failed to load transactions from Local Storage:", error);
    return [];
  }
}

/**
 * Save the current transactions array to browser Local Storage.
 */
function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

/**
 * Format a number as a currency string (e.g., $120.50 or -$45.00).
 */
function formatCurrency(value) {
  const formatted = Math.abs(value).toFixed(2);
  return value < 0 ? `-$${formatted}` : `$${formatted}`;
}

/**
 * Calculate total income, total expenses, and balance,
 * then update the three dashboard summary cards.
 */
function updateDashboard() {
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const transaction of transactions) {
    if (transaction.type === "income") {
      totalIncome += transaction.amount;
    } else if (transaction.type === "expense") {
      totalExpenses += transaction.amount;
    }
  }

  const totalBalance = totalIncome - totalExpenses;

  totalBalanceEl.textContent = formatCurrency(totalBalance);
  totalIncomeEl.textContent = formatCurrency(totalIncome);
  totalExpensesEl.textContent = formatCurrency(totalExpenses);
}

/**
 * Create a single <li> element for a transaction and return it.
 * Uses class "income" or "expense" to match style.css visual indicators.
 */
function createTransactionElement(transaction) {
  const listItem = document.createElement("li");
  listItem.classList.add(transaction.type);

  const descriptionEl = document.createElement("strong");
  descriptionEl.textContent = transaction.description;

  const typeEl = document.createElement("small");
  typeEl.textContent = transaction.type === "income" ? "Income" : "Expense";

  const amountEl = document.createElement("span");
  const sign = transaction.type === "income" ? "+" : "-";
  amountEl.textContent = `${sign}${formatCurrency(transaction.amount)}`;

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute(
    "aria-label",
    `Delete ${transaction.description}`
  );
  deleteButton.addEventListener("click", () => {
    deleteTransaction(transaction.id);
  });

  listItem.append(descriptionEl, typeEl, amountEl, deleteButton);
  return listItem;
}

/**
 * Render all transactions inside the Transaction History list.
 */
function renderTransactions() {
  transactionList.innerHTML = "";

  for (const transaction of transactions) {
    const item = createTransactionElement(transaction);
    transactionList.appendChild(item);
  }
}

/**
 * Validate form inputs, create a new transaction, save it,
 * and refresh the UI.
 */
function handleFormSubmit(event) {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const rawAmount = amountInput.value.trim();
  const amount = Math.round(Number(rawAmount) * 100) / 100;
  const type = typeSelect.value;

  // Validate description
  if (!description) {
    alert("Please enter a valid description.");
    descriptionInput.focus();
    return;
  }

  // Validate amount (must be a finite number greater than 0)
  if (!rawAmount || Number.isNaN(amount) || !Number.isFinite(amount) || amount <= 0) {
    alert("Please enter an amount greater than 0.");
    amountInput.focus();
    return;
  }

  // Validate transaction type
  if (type !== "income" && type !== "expense") {
    alert("Please select a valid transaction type.");
    typeSelect.focus();
    return;
  }

  const newTransaction = {
    id: Date.now() + Math.random(),
    description,
    amount,
    type,
  };

  transactions.push(newTransaction);
  saveTransactions();
  renderTransactions();
  updateDashboard();

  // Reset form inputs for the next entry
  transactionForm.reset();
  descriptionInput.focus();
}

/**
 * Remove a transaction by its ID, update Local Storage,
 * and refresh the list and dashboard.
 */
function deleteTransaction(id) {
  transactions = transactions.filter((transaction) => transaction.id !== id);
  saveTransactions();
  renderTransactions();
  updateDashboard();
}

// Listen for form submission
transactionForm.addEventListener("submit", handleFormSubmit);

// Initial render when the page loads
renderTransactions();
updateDashboard();
