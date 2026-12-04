
// Get HTML Elements
const form = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");
const filterInput = document.getElementById("filter");

// Load saved transactions
let transactions = [];

try {
    const savedData = JSON.parse(
        localStorage.getItem("transactions")
    );

    if (Array.isArray(savedData)) {
        transactions = savedData;
    }
} catch (error) {
    console.error("Unable to load saved transactions:", error);
}

// Set today's date
dateInput.value = new Date().toLocaleDateString("en-CA");

// Format currency
function formatMoney(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Add Transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Form Validation
    if (!description || !amountInput.value ||
        !type || !category || !date) {

        errorMessage.textContent = "Please fill all fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent =
            "Amount must be a positive number.";
        return;
    }

    // Create Transaction Object
    const transaction = {
        id: crypto.randomUUID(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    // Add to Array
    transactions.push(transaction);

    // Save and Update
    saveTransactions();
    updateDashboard();

    // Reset Form
    form.reset();
    dateInput.value = new Date().toLocaleDateString("en-CA");
    errorMessage.textContent = "";
});

// Update Dashboard
function updateDashboard() {

    let income = 0;
    let expense = 0;

    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }

    });

    const currentBalance = income - expense;

    totalIncome.textContent = formatMoney(income);
    totalExpense.textContent = formatMoney(expense);
    balance.textContent = formatMoney(currentBalance);

    displayTransactions();
}

// Display Transactions
function displayTransactions() {

    transactionList.innerHTML = "";

    const selectedFilter = filterInput.value;

    const filteredTransactions = transactions
        .filter(function(transaction) {
            return selectedFilter === "all" ||
                transaction.type === selectedFilter;
        })
        .slice()
        .reverse();

    // Empty State
    if (filteredTransactions.length === 0) {

        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-message";

        emptyMessage.textContent =
            transactions.length === 0
            ? "No transactions yet. Add your first transaction! 💰"
            : "No transactions found for this filter.";

        transactionList.appendChild(emptyMessage);
        return;
    }

    filteredTransactions.forEach(function(transaction) {

        const item = document.createElement("article");

        item.className = `transaction ${transaction.type}`;

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = transaction.description;

        const details = document.createElement("p");
        details.textContent =
            `${transaction.category} • ${transaction.date}`;

        info.appendChild(title);
        info.appendChild(details);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const amount = document.createElement("span");

        amount.className =
            `transaction-amount ${
                transaction.type === "income"
                ? "income-text"
                : "expense-text"
            }`;

        const sign =
            transaction.type === "income" ? "+" : "-";

        amount.textContent =
            sign + formatMoney(transaction.amount);

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.setAttribute(
            "aria-label",
            `Delete ${transaction.description}`
        );

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        right.appendChild(amount);
        right.appendChild(deleteButton);

        item.appendChild(info);
        item.appendChild(right);

        transactionList.appendChild(item);

    });
}

// Delete Transaction
function deleteTransaction(id) {

    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;
    });

    saveTransactions();
    updateDashboard();
}

// Filter Transactions
filterInput.addEventListener("change", function() {
    displayTransactions();
});

// Dark / Light Mode
const themeBtn = document.getElementById("themeBtn");

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️ Light Mode";
}

themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    localStorage.setItem(
        "theme",
        isDark ? "dark" : "light"
    );

    themeBtn.textContent =
        isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
});

// Export Transactions as CSV
const exportBtn = document.getElementById("exportBtn");

exportBtn.addEventListener("click", function() {

    if (transactions.length === 0) {
        alert("No transactions to export!");
        return;
    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(function(transaction) {

        return [
            transaction.description,
            transaction.amount,
            transaction.type,
            transaction.category,
            transaction.date
        ];

    });

    // Escape CSV values safely
    function escapeCSV(value) {
        return `"${String(value).replace(/"/g, '""')}"`;
    }

    const csvContent = [
        headers,
        ...rows
    ]
    .map(row => row.map(escapeCSV).join(","))
    .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "my-transactions.csv";

    link.click();

    URL.revokeObjectURL(url);
});

// Initial Dashboard
updateDashboard();
