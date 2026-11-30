let checker = localStorage.getItem("name")
if (!checker) {
    window.location.href = "login.html"
}

const userName = document.getElementById("userName")
if (userName && checker) {
    userName.textContent = checker
}

const menuBtn = document.getElementById("menuBtn")
const navMenu = document.getElementById("navMenu")
if (menuBtn && navMenu) {
    menuBtn.addEventListener("click", () => {
        navMenu.classList.toggle("open")
    })
}

const logoutBtn = document.getElementById("logoutBtn")
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("name")
        localStorage.removeItem("pin")
        window.location.href = "login.html"
    })
}

const dateInput = document.getElementById("date")
if (dateInput) {
    dateInput.value = new Date().toISOString().split("T")[0]
}

// --- Daily Checklist ---
const checklistForm = document.getElementById("checklist-form")
const taskInput = document.getElementById("taskInput")
const checklistList = document.getElementById("checklist-list")
const checklistCount = document.getElementById("checklistCount")
const resetChecklistBtn = document.getElementById("resetChecklistBtn")

const defaultTasks = [
    { id: 1, text: "Check today's budget", done: false },
    { id: 2, text: "Log all daily expenses", done: false },
    { id: 3, text: "Review borrowed or lended money", done: false }
]

let checklist = JSON.parse(localStorage.getItem("dailyChecklist")) || defaultTasks

function saveChecklist() {
    localStorage.setItem("dailyChecklist", JSON.stringify(checklist))
}

function renderChecklist() {
    if (!checklistList) return

    const doneCount = checklist.filter(item => item.done).length
    if (checklistCount) {
        checklistCount.textContent = `${doneCount} / ${checklist.length} done`
    }

    if (checklist.length === 0) {
        checklistList.innerHTML = '<p style="text-align:center; color:#64748b; padding:12px;">No tasks for today.</p>'
        return
    }

    checklistList.innerHTML = checklist.map(item => `
        <div class="checklist-item">
            <label class="checklist-label">
                <input
                    type="checkbox"
                    ${item.done ? "checked" : ""}
                    onchange="toggleTask(${item.id})"
                >
                <span class="${item.done ? "done" : ""}">${item.text}</span>
            </label>
            <button
                type="button"
                class="delete-task-btn"
                onclick="deleteTask(${item.id})"
                title="Remove task"
            >&times;</button>
        </div>
    `).join("")
}

function toggleTask(id) {
    checklist = checklist.map(item => {
        if (item.id === id) {
            return { ...item, done: !item.done }
        }
        return item
    })
    saveChecklist()
    renderChecklist()
}

function deleteTask(id) {
    checklist = checklist.filter(item => item.id !== id)
    saveChecklist()
    renderChecklist()
}

if (checklistForm) {
    checklistForm.addEventListener("submit", (e) => {
        e.preventDefault()
        const text = taskInput.value.trim()
        if (!text) return

        checklist.push({
            id: Date.now(),
            text: text,
            done: false
        })

        saveChecklist()
        taskInput.value = ""
        renderChecklist()
    })
}

if (resetChecklistBtn) {
    resetChecklistBtn.addEventListener("click", () => {
        checklist = checklist.map(item => ({ ...item, done: false }))
        saveChecklist()
        renderChecklist()
    })
}

// --- Expense Tracker ---
let transactions = JSON.parse(localStorage.getItem("transactions")) || []

const form = document.getElementById("transaction-form")
const transactionList = document.getElementById("transaction-list")
const incomeEl = document.getElementById("income")
const expenseEl = document.getElementById("expense")
const borrowedEl = document.getElementById("borrowed")
const lendedEl = document.getElementById("lended")
const prevBtn = document.getElementById("prevBtn")
const nextBtn = document.getElementById("nextBtn")
const pageInfo = document.getElementById("pageInfo")

const itemsPerPage = 10
let currentPage = 1

function updateDashboard() {
    let totalIncome = 0
    let totalExpense = 0
    let totalBorrowed = 0
    let totalLended = 0

    transactions.forEach(t => {
        const amt = parseFloat(t.amount) || 0
        if (t.type === "income") {
            totalIncome += amt
        } else if (t.type === "expense") {
            totalExpense += amt
        } else if (t.type === "borrowed") {
            totalBorrowed += amt
        } else if (t.type === "lended" || t.type === "lent") {
            totalLended += amt
        }
    })

    if (incomeEl) {
        incomeEl.textContent = `₹${totalIncome.toLocaleString("en-IN")}`
    }
    if (expenseEl) {
        expenseEl.textContent = `₹${totalExpense.toLocaleString("en-IN")}`
    }
    if (borrowedEl) {
        borrowedEl.textContent = `₹${totalBorrowed.toLocaleString("en-IN")}`
    }
    if (lendedEl) {
        lendedEl.textContent = `₹${totalLended.toLocaleString("en-IN")}`
    }
}

function renderTransactions() {
    if (!transactionList) return

    updateDashboard()

    if (transactions.length === 0) {
        transactionList.innerHTML = '<p style="text-align:center; color:#64748b; padding:20px;">No transactions yet.</p>'
        if (pageInfo) pageInfo.textContent = "Page 1 of 1"
        if (prevBtn) prevBtn.disabled = true
        if (nextBtn) nextBtn.disabled = true
        return
    }

    const totalPages = Math.ceil(transactions.length / itemsPerPage) || 1
    if (currentPage > totalPages) currentPage = totalPages
    if (currentPage < 1) currentPage = 1

    const startIndex = (currentPage - 1) * itemsPerPage
    const pageItems = transactions.slice(startIndex, startIndex + itemsPerPage)

    transactionList.innerHTML = pageItems.map(t => {
        let sign = ""
        let amountClass = ""

        if (t.type === "income") {
            sign = "+"
            amountClass = "income-amount"
        } else if (t.type === "expense") {
            sign = "-"
            amountClass = "expense-amount"
        } else if (t.type === "borrowed") {
            sign = "+"
            amountClass = "borrowed-amount"
        } else if (t.type === "lended" || t.type === "lent") {
            sign = "-"
            amountClass = "lended-amount"
        }

        const formattedAmount = `${sign}₹${(parseFloat(t.amount) || 0).toLocaleString("en-IN")}`
        const desc = t.description ? t.description : t.category
        const typeName = t.type ? t.type.charAt(0).toUpperCase() + t.type.slice(1) : ""
        return `
            <div class="transaction-item">
                <div>
                    <h4>${desc}</h4>
                    <p>${t.category} • ${typeName} • ${t.date}</p>
                </div>
                <span class="${amountClass}">${formattedAmount}</span>
            </div>
        `
    }).join("")

    if (pageInfo) pageInfo.textContent = `Page ${currentPage} of ${totalPages}`
    if (prevBtn) prevBtn.disabled = currentPage === 1
    if (nextBtn) nextBtn.disabled = currentPage === totalPages
}

if (form) {
    form.addEventListener("submit", (e) => {
        e.preventDefault()

        const type = document.getElementById("type").value
        const amount = document.getElementById("amount").value
        const category = document.getElementById("category").value
        const date = document.getElementById("date").value
        const description = document.getElementById("description").value

        const newTx = {
            id: Date.now(),
            type,
            amount,
            category,
            date,
            description
        }

        transactions.unshift(newTx)
        localStorage.setItem("transactions", JSON.stringify(transactions))

        form.reset()
        if (dateInput) {
            dateInput.value = new Date().toISOString().split("T")[0]
        }

        currentPage = 1
        renderTransactions()
    })
}

if (prevBtn) {
    prevBtn.addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--
            renderTransactions()
        }
    })
}

if (nextBtn) {
    nextBtn.addEventListener("click", () => {
        const totalPages = Math.ceil(transactions.length / itemsPerPage)
        if (currentPage < totalPages) {
            currentPage++
            renderTransactions()
        }
    })
}

renderChecklist()
renderTransactions()
