// Get HTML elements
const form = document.getElementById("transactionForm");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const emptyMessage = document.getElementById("emptyMessage");
const errorMessage = document.getElementById("errorMessage");

const search = document.getElementById("search");
const filter = document.getElementById("filter");

const submitBtn = document.getElementById("submitBtn");
const cancelEdit = document.getElementById("cancelEdit");

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions") || "[]"
);

let editId = null;

// Set today's date
date.value = new Date().toLocaleDateString("en-CA");

// Format currency
const formatMoney = (value) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(value);

// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Update summary cards
function updateSummary() {

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expenses = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    totalIncome.textContent = formatMoney(income);
    totalExpense.textContent = formatMoney(expenses);
    balance.textContent = formatMoney(income - expenses);
}

// Display transactions
function displayTransactions() {

    transactionList.innerHTML = "";

    const searchText = search.value.toLowerCase();

    const filteredTransactions = transactions.filter(item => {

        const matchesSearch =
            item.description.toLowerCase().includes(searchText) ||
            item.category.toLowerCase().includes(searchText);

        const matchesType =
            filter.value === "all" ||
            item.type === filter.value;

        return matchesSearch && matchesType;
    });

    emptyMessage.style.display =
        filteredTransactions.length === 0 ? "block" : "none";

    if (transactions.length === 0) {
        emptyMessage.textContent =
            "No transactions yet. Add your first transaction!";
    } else {
        emptyMessage.textContent =
            "No matching transactions found.";
    }

    filteredTransactions.forEach(item => {

        const transaction = document.createElement("div");
        transaction.className = "transaction";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = item.description;

        const details = document.createElement("p");
        details.textContent = `${item.category} • ${item.date}`;

        info.append(title, details);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const money = document.createElement("div");
        money.className = "transaction-amount " +
            (item.type === "income" ? "income-text" : "expense-text");

        money.textContent =
            (item.type === "income" ? "+ " : "- ") +
            formatMoney(item.amount);

        const editButton = document.createElement("button");
        editButton.className = "action-btn edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editTransaction(item.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteTransaction(item.id));

        right.append(money, editButton, deleteButton);
        transaction.append(info, right);

        transactionList.appendChild(transaction);
    });

    updateSummary();
}

// Add or update transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const descriptionValue = description.value.trim();
    const amountValue = Number(amount.value);
    const categoryValue = category.value;
    const dateValue = date.value;

    if (!descriptionValue || !categoryValue || !dateValue) {
        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (!Number.isFinite(amountValue) || amountValue <= 0) {
        errorMessage.textContent =
            "Amount must be a positive number.";
        return;
    }

    errorMessage.textContent = "";

    if (editId !== null) {

        const index = transactions.findIndex(
            item => item.id === editId
        );

        if (index !== -1) {
            transactions[index] = {
                id: editId,
                description: descriptionValue,
                amount: amountValue,
                type: type.value,
                category: categoryValue,
                date: dateValue
            };
        }

        editId = null;

        submitBtn.textContent = "+ Add Transaction";
        cancelEdit.classList.add("hidden");

    } else {

        const newTransaction = {
            id: Date.now().toString() +
                Math.random().toString(36).slice(2),
            description: descriptionValue,
            amount: amountValue,
            type: type.value,
            category: categoryValue,
            date: dateValue
        };

        transactions.unshift(newTransaction);
    }

    saveTransactions();
    displayTransactions();

    form.reset();
    date.value = new Date().toLocaleDateString("en-CA");
});

// Edit transaction
function editTransaction(id) {

    const item = transactions.find(
        transaction => transaction.id === id
    );

    if (!item) return;

    description.value = item.description;
    amount.value = item.amount;
    type.value = item.type;
    category.value = item.category;
    date.value = item.date;

    editId = id;

    submitBtn.textContent = "Update Transaction";
    cancelEdit.classList.remove("hidden");

    document.getElementById("formTitle").textContent =
        "Edit Transaction";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Cancel editing
cancelEdit.addEventListener("click", function() {

    editId = null;
    form.reset();

    date.value = new Date().toLocaleDateString("en-CA");

    submitBtn.textContent = "+ Add Transaction";
    cancelEdit.classList.add("hidden");

    document.getElementById("formTitle").textContent =
        "Add Transaction";

    errorMessage.textContent = "";
});

// Delete transaction
function deleteTransaction(id) {

    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    transactions = transactions.filter(
        item => item.id !== id
    );

    if (editId === id) {
        editId = null;
        form.reset();
        date.value = new Date().toLocaleDateString("en-CA");
        submitBtn.textContent = "+ Add Transaction";
        cancelEdit.classList.add("hidden");
        document.getElementById("formTitle").textContent =
            "Add Transaction";
    }

    saveTransactions();
    displayTransactions();
}

// Search transactions
search.addEventListener("input", displayTransactions);

// Filter transactions
filter.addEventListener("change", displayTransactions);

// Dark and light mode
const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeBtn.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";

    localStorage.setItem("darkMode", isDark);
});

// Restore theme
if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️ Light Mode";
}

// Export transactions as CSV
document.getElementById("exportBtn").addEventListener("click", function() {

    if (transactions.length === 0) {
        alert("No transactions available to export.");
        return;
    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(item => [
        item.description,
        item.amount,
        item.type,
        item.category,
        item.date
    ]);

    const csvContent = [headers, ...rows]
        .map(row => row.map(value =>
            `"${String(value).replace(/"/g, '""')}"`
        ).join(","))
        .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "income-expense-transactions.csv";

    link.click();

    URL.revokeObjectURL(url);
});

// Initial display
displayTransactions();

console.log("Income & Expense Tracker is running successfully!");