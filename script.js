
const form = document.getElementById("expenseForm");
const expenseList = document.getElementById("expenseList");
const totalAmount = document.getElementById("totalAmount");
const categorySummary = document.getElementById("categorySummary");

// Load Expenses from Backend
async function loadExpenses() {

    const response = await fetch("/expenses");
    const expenses = await response.json();

    expenseList.innerHTML = "";

    let total = 0;

    let categories = {
        Food: 0,
        Travel: 0,
        Shopping: 0,
        Education: 0,
        Other: 0
    };

    // Display Expenses
    expenses.forEach(function(expense) {

        const li = document.createElement("li");

        const details = document.createElement("span");

        details.textContent = expense.name + " - ₹" +
            expense.amount + " (" + expense.category + ") ";

        // Edit Button
        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.addEventListener("click", async function() {

            const newName = prompt(
                "Enter new expense name:",
                expense.name
            );

            if (newName === null) return;

            const newAmount = prompt(
                "Enter new amount:",
                expense.amount
            );

            if (newAmount === null) return;

            const newCategory = prompt(
                "Enter new category (Food, Travel, Shopping, Education, Other):",
                expense.category
            );

            if (newCategory === null) return;

            const response = await fetch(
                "/expenses/" + expense.id,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: newName,
                        amount: newAmount,
                        category: newCategory.trim()
                    })
                }
            );

            if (response.ok) {
                loadExpenses();
            } else {
                alert("Could not update expense!");
            }

        });

        // Delete Button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async function() {

            const response = await fetch(
                "/expenses/" + expense.id,
                {
                    method: "DELETE"
                }
            );

            if (response.ok) {
                loadExpenses();
            } else {
                alert("Could not delete expense!");
            }

        });

        li.appendChild(details);
        li.appendChild(editButton);
        li.appendChild(deleteButton);

        expenseList.appendChild(li);

        // Calculate Total
        total += Number(expense.amount);

        // Calculate Category-wise Expenses
        if (categories[expense.category] !== undefined) {
            categories[expense.category] += Number(expense.amount);
        }

    });

    // Display Total
    totalAmount.textContent = total;

    // Display Category Summary
    categorySummary.innerHTML = "";

    for (let category in categories) {

        const div = document.createElement("div");

        div.textContent = category + ": ₹" + categories[category];

        categorySummary.appendChild(div);

    }

}

// Add New Expense
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("expenseName").value;
    const amount = document.getElementById("expenseAmount").value;
    const category = document.getElementById("expenseCategory").value;

    const response = await fetch("/expenses", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            name: name,
            amount: amount,
            category: category
        })

    });

    if (response.ok) {

        form.reset();

        loadExpenses();

    } else {

        alert("Could not add expense!");

    }

});

// Display Existing Expenses
loadExpenses();

