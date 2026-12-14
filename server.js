const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// On Render, set DATA_FILE=/var/data/expenses.json and attach a disk at /var/data.
// Locally, the app uses the expenses.json file in this project directory.
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, "expenses.json");
const INITIAL_DATA_FILE = path.join(__dirname, "expenses.json");

if (!fs.existsSync(DATA_FILE)) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    if (fs.existsSync(INITIAL_DATA_FILE) && DATA_FILE !== INITIAL_DATA_FILE) {
        fs.copyFileSync(INITIAL_DATA_FILE, DATA_FILE);
    } else {
        fs.writeFileSync(DATA_FILE, "[]", "utf8");
    }
}

app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});
app.get("/style.css", (req, res) => {
    res.sendFile(path.join(__dirname, "style.css"));
});
app.get("/script.js", (req, res) => {
    res.sendFile(path.join(__dirname, "script.js"));
});
app.use("/images", express.static(path.join(__dirname, "images")));

function readExpenses() {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveExpenses(expenses) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2), "utf8");
}

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/expenses", (req, res) => {
    try {
        res.json(readExpenses());
    } catch (error) {
        console.error("Could not read expenses:", error);
        res.status(500).json({ message: "Could not load expenses" });
    }
});

app.post("/expenses", (req, res) => {
    try {
        const { name, amount, category } = req.body;
        if (!name || !Number.isFinite(Number(amount)) || Number(amount) <= 0 || !category) {
            return res.status(400).json({ message: "Please provide a name, valid amount, and category." });
        }

        const expenses = readExpenses();
        const newExpense = {
            id: Date.now(),
            name: String(name).trim(),
            amount: Number(amount),
            category: String(category).trim()
        };

        expenses.push(newExpense);
        saveExpenses(expenses);
        res.status(201).json({ message: "Expense added successfully!", expense: newExpense });
    } catch (error) {
        console.error("Could not add expense:", error);
        res.status(500).json({ message: "Could not add expense" });
    }
});

app.delete("/expenses/:id", (req, res) => {
    try {
        const expenses = readExpenses();
        const id = Number(req.params.id);
        const updatedExpenses = expenses.filter(expense => expense.id !== id);

        if (updatedExpenses.length === expenses.length) {
            return res.status(404).json({ message: "Expense not found" });
        }

        saveExpenses(updatedExpenses);
        res.json({ message: "Expense deleted successfully!" });
    } catch (error) {
        console.error("Could not delete expense:", error);
        res.status(500).json({ message: "Could not delete expense" });
    }
});

app.put("/expenses/:id", (req, res) => {
    try {
        const expenses = readExpenses();
        const id = Number(req.params.id);
        const expense = expenses.find(item => item.id === id);

        if (!expense) {
            return res.status(404).json({ message: "Expense not found" });
        }

        const { name, amount, category } = req.body;
        if (!name || !Number.isFinite(Number(amount)) || Number(amount) <= 0 || !category) {
            return res.status(400).json({ message: "Please provide a name, valid amount, and category." });
        }

        expense.name = String(name).trim();
        expense.amount = Number(amount);
        expense.category = String(category).trim();
        saveExpenses(expenses);
        res.json({ message: "Expense updated successfully!" });
    } catch (error) {
        console.error("Could not update expense:", error);
        res.status(500).json({ message: "Could not update expense" });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Spend Smart is running on port ${PORT}`);
});
