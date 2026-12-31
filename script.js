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
const errorMessage = document.getElementById("errorMessage");
const filterType = document.getElementById("filterType");
const themeBtn = document.getElementById("themeBtn");
let transactions = JSON.parse(
    localStorage.getItem("transactions") || "[]"
);
date.value = new Date().toISOString().split("T")[0];
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

function formatCurrency(value) {
    return "₹" + value.toFixed(2);
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const desc = description.value.trim();
    const amt = Number(amount.value);
    const transactionType = type.value;
    const transactionCategory = category.value;
    const transactionDate = date.value;

    if (
        !desc ||
        !amount.value ||
        !transactionType ||
        !transactionCategory ||
        !transactionDate
    ) {
        errorMessage.textContent = "Please fill all the fields!";
        return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
        errorMessage.textContent = "Amount must be a positive number!";
        return;
    }
    if (new Date(transactionDate + "T00:00:00") > new Date(new Date().toDateString())) {
        errorMessage.textContent = "Future dates are not allowed!";
        return;
    }
    const transaction = {
        id: Date.now() + Math.random(),
        description: desc,
        amount: amt,
        type: transactionType,
        category: transactionCategory,
        date: transactionDate
    };
    transactions.push(transaction);
    saveTransactions();
    updateDisplay();
    form.reset();
    date.value = new Date().toISOString().split("T")[0];
    errorMessage.textContent = "";
});
function updateDisplay() {
    let income = 0;
    let expense = 0;
    transactions.forEach(function(item) {
        if (item.type === "income") {
            income += item.amount;
        } else {
            expense += item.amount;
        }
    });
    totalIncome.textContent = formatCurrency(income);
    totalExpense.textContent = formatCurrency(expense);
    balance.textContent = formatCurrency(income - expense);
    displayTransactions();
}
function displayTransactions() {
    transactionList.innerHTML = "";

    const selectedFilter = filterType.value;

    const filteredTransactions = transactions.filter(function(item) {
        return selectedFilter === "all" ||
               item.type === selectedFilter;
    });
    if (filteredTransactions.length === 0) {
        transactionList.textContent =
            "No transactions available.";
        transactionList.className = "empty";
        return;
    }

    transactionList.className = "";

    filteredTransactions.forEach(function(item) {
        const div = document.createElement("div");
        div.className = item.type === "income"
            ? "transaction-item income-item"
            : "transaction-item expense-item";
        const info = document.createElement("div");
        info.className = "transaction-info";
        const heading = document.createElement("h4");
        heading.textContent = item.description;

        const details = document.createElement("small");
        details.textContent =
            item.category + " | " + item.date;

        info.append(heading, details);

        const price = document.createElement("span");
        price.className = "transaction-amount";
        price.textContent =
            (item.type === "income" ? "+ " : "- ") +
            formatCurrency(item.amount);
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.addEventListener("click", function() {
            deleteTransaction(item.id);
        });

        div.append(info, price, deleteButton);
        transactionList.appendChild(div);
    });
}

function deleteTransaction(id) {
    transactions = transactions.filter(function(item) {
        return item.id !== id;
    });

    saveTransactions();
    updateDisplay();
}
filterType.addEventListener("change", function() {
    displayTransactions();
});

themeBtn.addEventListener("click", function() {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeBtn.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

    localStorage.setItem("darkMode", isDark);
});
if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️ Light Mode";
}
updateDisplay();
