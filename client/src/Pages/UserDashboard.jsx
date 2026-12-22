import { useCallback, useEffect, useState } from "react"
import { useAuth } from "../Context/AuthContext"

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from "recharts"

function UserDashboard() {

    const { user, loading, authStatus } = useAuth()

    const [transactions, setTransactions] = useState([])

    const fetchTransactions = useCallback(async () => {
        try {

            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/transactions`,
                {
                    method: "GET",
                    credentials: "include"
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch transactions")
            }

            setTransactions(data.transactions)

        } catch (error) {
            console.error("Error fetching transactions:", error)
        }
    }, [])

    useEffect(() => {

        if (!loading && authStatus === "VERIFIED" && user?._id) {
            fetchTransactions()
        }
    }, [loading, authStatus, user?._id, fetchTransactions])

    // ==========================================================================================================================

    const [showModal, setShowModal] = useState(false)
    const [transactionType, setTransactionType] = useState("income")
    const [submitting, setSubmitting] = useState(false)

    const [formData, setFormData] = useState({
        title: "",
        category: "",
        amount: "",
        date: new Date().toISOString().split("T")[0]
    })

    const handleAddTransaction = async (e) => {
        e.preventDefault()

        if (!formData.title.trim() || !formData.category.trim() ||
            !formData.amount || Number(formData.amount) <= 0) {
            alert("Please enter valid transaction details.")
            return
        }

        try {
            setSubmitting(true)

            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/transactions`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        ...formData,
                        amount: Number(formData.amount),
                        type: transactionType
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || "Failed to add transaction")
            }

            // Refresh transactions
            await fetchTransactions()

            // Reset form
            setFormData({
                title: "",
                category: "",
                amount: "",
                date: new Date().toISOString().split("T")[0]
            })

            setShowModal(false)

        } catch (error) {
            console.error("Add transaction error:", error)
            alert(error.message)

        } finally {
            setSubmitting(false)
        }
    }

    const financeData = transactions.reduce(
        (acc, transaction) => {
            const amount = Number(transaction.amount)

            if (transaction.type === "income") {
                acc.income += amount
            } else if (transaction.type === "expense") {
                acc.expenses += amount
            }

            acc.balance = acc.income - acc.expenses
            acc.savings = acc.balance

            return acc
        },
        {
            balance: 0,
            income: 0,
            expenses: 0,
            savings: 0
        }
    )

    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [selectedTransaction, setSelectedTransaction] = useState(null)
    const [deleting, setDeleting] = useState(false)

    const handleDeleteTransaction = async () => {
        if (!selectedTransaction) return

        try {
            setDeleting(true)

            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/transactions/${selectedTransaction._id}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete transaction")
            }

            setTransactions((prevTransactions) =>
                prevTransactions.filter(
                    (transaction) => transaction._id !== selectedTransaction._id
                )
            )

            setShowDeleteModal(false)
            setSelectedTransaction(null)

        } catch (error) {
            console.error("Delete transaction error:", error)
            alert(error.message)

        } finally {
            setDeleting(false)
        }
    }

    // ==========================================================================================================================

    // Filter states
    const [search, setSearch] = useState("")
    const [category, setCategory] = useState("All")
    const [sortBy, setSortBy] = useState("date")
    const [sortOrder, setSortOrder] = useState("asc")

    // Filter and sort transactions
    const filteredTransactions = transactions
        .filter((transaction) => {

            const matchesSearch =
                transaction.title.toLowerCase().includes(search.toLowerCase()) ||
                transaction.category.toLowerCase().includes(search.toLowerCase()) ||
                transaction.amount.toString().includes(search)

            const matchesCategory =
                category === "All" || transaction.category === category

            return matchesSearch && matchesCategory
        })
        .sort((a, b) => {

            let comparison = 0

            if (sortBy === "amount") {
                comparison = a.amount - b.amount
            }

            else if (sortBy === "date") {
                comparison = new Date(a.date) - new Date(b.date)
            }

            else if (sortBy === "category") {
                comparison = a.category.localeCompare(b.category)
            }

            return sortOrder === "asc" ? comparison : -comparison
        })

    // ==========================================================================================================================

    const handleLogout = async () => {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/auth/logout`,
                {
                    method: "POST",
                    credentials: "include"
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message)
            }

            window.location.href = "/login"

        } catch (error) {
            console.error("Logout error:", error)
        }
    }

    // Category-wise expenses for pie chart
    const expenseCategoryData = transactions
        .filter((transaction) => transaction.type === "expense")
        .reduce((acc, transaction) => {
            const category = transaction.category

            const existing = acc.find((item) => item.name === category)

            if (existing) {
                existing.value += Number(transaction.amount)
            } else {
                acc.push({
                    name: category,
                    value: Number(transaction.amount)
                })
            }

            return acc
        }, [])


    // ==========================================================================================================================

    // Month-wise income and expenses for bar chart
    const monthlyData = transactions.reduce((acc, transaction) => {
        const date = new Date(transaction.date)

        const month = date.toLocaleString("en-IN", {
            month: "short",
            year: "numeric"
        })

        let existing = acc.find((item) => item.month === month)

        if (!existing) {
            existing = {
                month,
                income: 0,
                expenses: 0,
                timestamp: new Date(date.getFullYear(), date.getMonth()).getTime()
            }

            acc.push(existing)
        }

        if (transaction.type === "income") {
            existing.income += Number(transaction.amount)
        } else {
            existing.expenses += Number(transaction.amount)
        }

        return acc
    }, []).sort((a, b) => a.timestamp - b.timestamp)

    // ==========================================================================================================================

    // 1. Place this inside your component before `return (...)`
    const [theme, setTheme] = useState(() => {
        if (typeof window !== "undefined") {
            return localStorage.getItem("theme") || "dark"
        }
        return "dark"
    })

    const isDark = theme === "dark"

    const toggleTheme = () => {
        const nextTheme = isDark ? "light" : "dark"
        setTheme(nextTheme)
        if (typeof window !== "undefined") {
            localStorage.setItem("theme", nextTheme)
        }
    }

    const t = {
        page: isDark ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-900",
        headerBorder: isDark ? "border-slate-800" : "border-slate-200",
        card: isDark
            ? "border-slate-800 bg-slate-900"
            : "border-slate-200 bg-white shadow-sm",
        subCard: isDark
            ? "border-slate-800 bg-slate-950/60"
            : "border-slate-200 bg-slate-50",
        heading: isDark ? "text-white" : "text-slate-900",
        muted: isDark ? "text-slate-400" : "text-slate-500",
        subtle: isDark ? "text-slate-500" : "text-slate-400",
        secondaryBtn: isDark
            ? "border-slate-700 bg-slate-900 text-slate-300 hover:border-indigo-500 hover:bg-slate-800 hover:text-white"
            : "border-slate-300 bg-white text-slate-700 shadow-sm hover:border-indigo-500 hover:bg-slate-100 hover:text-slate-900",
        logoutBtn: isDark
            ? "border-red-500/30 bg-red-500/10 text-red-400 hover:border-red-500 hover:bg-red-500 hover:text-white"
            : "border-red-200 bg-red-50 text-red-600 hover:border-red-600 hover:bg-red-600 hover:text-white",
        input: isDark
            ? "border-slate-700 bg-slate-950 text-white placeholder:text-slate-500"
            : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400",
        select: isDark
            ? "border-slate-700 bg-slate-950 text-slate-300"
            : "border-slate-300 bg-white text-slate-700",
        badge: isDark
            ? "bg-slate-800 text-slate-300"
            : "bg-slate-200/80 text-slate-700",
        divide: isDark ? "divide-slate-800" : "divide-slate-200",
        rowHover: isDark ? "hover:bg-slate-800/30" : "hover:bg-slate-50",
        incomeText: isDark ? "text-emerald-400" : "text-emerald-600",
        expenseText: isDark ? "text-red-400" : "text-red-600",
        savingsText: isDark ? "text-indigo-400" : "text-indigo-600",
        deleteBtn: isDark
            ? "text-red-400 hover:bg-red-500/10 hover:text-red-300"
            : "text-red-600 hover:bg-red-50 hover:text-red-700",
        modalBackdrop: isDark ? "bg-black/70" : "bg-slate-900/50",
        modalClose: isDark
            ? "text-slate-400 hover:bg-slate-800 hover:text-white"
            : "text-slate-500 hover:bg-slate-100 hover:text-slate-900",
        modalWarning: isDark
            ? "border-red-500/20 bg-red-500/10 text-slate-300"
            : "border-red-200 bg-red-50 text-red-800",
        modalCancel: isDark
            ? "border-slate-700 text-slate-300 hover:bg-slate-800"
            : "border-slate-300 text-slate-700 hover:bg-slate-100",
        chartGrid: isDark ? "#334155" : "#e2e8f0",
        chartAxis: isDark ? "#94a3b8" : "#64748b",
        tooltipStyle: isDark
            ? {
                backgroundColor: "#0f172a",
                borderColor: "#334155",
                borderRadius: "0.75rem",
                color: "#f8fafc"
            }
            : {
                backgroundColor: "#ffffff",
                borderColor: "#e2e8f0",
                borderRadius: "0.75rem",
                color: "#0f172a",
                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)"
            }
    }

    // ==========================================================================================================================

    return (
        <div className={`min-h-screen px-4 py-6 transition-colors duration-200 sm:px-6 sm:py-8 lg:px-8 ${t.page}`}>
            <div className="mx-auto max-w-7xl space-y-8">

                {/* Header */}
                <header className={`flex flex-col gap-6 border-b pb-6 lg:flex-row lg:items-center lg:justify-between ${t.headerBorder}`}>

                    {/* Profile Section */}
                    <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-base font-bold text-white shadow-lg shadow-indigo-600/20 transition-transform duration-200 hover:scale-105 sm:h-12 sm:w-12 sm:text-lg">
                            {user.name
                                ?.split(" ")
                                .map((word) => word[0])
                                .join("")
                                .toUpperCase()
                                .slice(0, 2)}
                        </div>

                        <div className="min-w-0">
                            <h1 className={`truncate text-xl font-bold sm:text-2xl ${t.heading}`}>
                                Hi, {user.name}
                            </h1>
                            <p className={`mt-0.5 text-sm ${t.muted}`}>
                                Here's your financial overview.
                            </p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">

                        {/* Theme Toggle */}
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                            className={`group flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all duration-200 active:scale-95 sm:px-4 ${t.secondaryBtn}`}
                        >
                            {isDark ? (
                                <>
                                    <svg className="h-4 w-4 text-amber-400 transition-transform duration-300 group-hover:rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
                                    </svg>
                                    <span>Light</span>
                                </>
                            ) : (
                                <>
                                    <svg className="h-4 w-4 text-indigo-600 transition-transform duration-300 group-hover:-rotate-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
                                    </svg>
                                    <span>Dark</span>
                                </>
                            )}
                        </button>

                        {/* Logout */}
                        <button
                            type="button"
                            onClick={handleLogout}
                            className={`group flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all duration-200 active:scale-95 sm:px-4 ${t.logoutBtn}`}
                        >
                            <svg className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
                            </svg>
                            <span>Logout</span>
                        </button>
                    </div>

                </header>

                {/* Summary Cards */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">

                    {/* Balance */}
                    <div className={`group rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-1 sm:p-6 ${t.card}`}>
                        <div className="flex items-center justify-between">
                            <p className={`text-sm font-medium ${t.muted}`}>
                                Total Balance
                            </p>
                            <span className={`flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${t.iconBoxBalance}`}>
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3" />
                                </svg>
                            </span>
                        </div>
                        <h2 className={`mt-2 truncate text-2xl font-bold sm:mt-3 sm:text-3xl ${t.heading}`}>
                            ₹{financeData.balance.toLocaleString("en-IN")}
                        </h2>
                        <p className={`mt-2 text-xs sm:mt-3 sm:text-sm ${t.incomeText}`}>
                            Available balance
                        </p>
                    </div>

                    {/* Income */}
                    <div className={`group rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-1 sm:p-6 ${t.card}`}>
                        <div className="flex items-center justify-between">
                            <p className={`text-sm font-medium ${t.muted}`}>
                                Total Income
                            </p>
                            <span className={`flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${t.iconBoxIncome}`}>
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
                                </svg>
                            </span>
                        </div>
                        <h2 className={`mt-2 truncate text-2xl font-bold sm:mt-3 sm:text-3xl ${t.incomeText}`}>
                            ₹{financeData.income.toLocaleString("en-IN")}
                        </h2>
                        <p className={`mt-2 text-xs sm:mt-3 sm:text-sm ${t.muted}`}>
                            Money received
                        </p>
                    </div>

                    {/* Expenses */}
                    <div className={`group rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-1 sm:p-6 ${t.card}`}>
                        <div className="flex items-center justify-between">
                            <p className={`text-sm font-medium ${t.muted}`}>
                                Total Expenses
                            </p>
                            <span className={`flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${t.iconBoxExpense}`}>
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6 9 12.75l4.286-4.286a11.948 11.948 0 0 1 4.306 6.43l.776 2.898m0 0 3.182-5.511m-3.182 5.51-5.511-3.181" />
                                </svg>
                            </span>
                        </div>
                        <h2 className={`mt-2 truncate text-2xl font-bold sm:mt-3 sm:text-3xl ${t.expenseText}`}>
                            ₹{financeData.expenses.toLocaleString("en-IN")}
                        </h2>
                        <p className={`mt-2 text-xs sm:mt-3 sm:text-sm ${t.muted}`}>
                            Money spent
                        </p>
                    </div>

                    {/* Savings */}
                    <div className={`group rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-1 sm:p-6 ${t.card}`}>
                        <div className="flex items-center justify-between">
                            <p className={`text-sm font-medium ${t.muted}`}>
                                Total Savings
                            </p>
                            <span className={`flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${t.iconBoxSavings}`}>
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                </svg>
                            </span>
                        </div>
                        <h2 className={`mt-2 truncate text-2xl font-bold sm:mt-3 sm:text-3xl ${t.savingsText}`}>
                            ₹{financeData.savings.toLocaleString("en-IN")}
                        </h2>
                        <p className={`mt-2 text-xs sm:mt-3 sm:text-sm ${t.muted}`}>
                            Income minus expenses
                        </p>
                    </div>

                </section>

                {/* Quick Actions */}
                <section className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-4">
                    <button
                        type="button"
                        onClick={() => {
                            setTransactionType("income")
                            setShowModal(true)
                        }}
                        className="group flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-500 hover:shadow-lg hover:shadow-emerald-600/25 active:scale-95 sm:px-6 sm:text-base"
                    >
                        <svg className="h-5 w-5 transition-transform duration-200 group-hover:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        <span>Add Income</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setTransactionType("expense")
                            setShowModal(true)
                        }}
                        className="group flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-500 hover:shadow-lg hover:shadow-red-600/25 active:scale-95 sm:px-6 sm:text-base"
                    >
                        <svg className="h-5 w-5 transition-transform duration-200 group-hover:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        <span>Add Expense</span>
                    </button>
                </section>

                {/* Charts Section */}
                <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">

                    {/* Expense Pie Chart */}
                    <div className={`min-w-0 rounded-2xl border p-5 transition-all duration-200 sm:p-6 lg:col-span-2 ${t.card}`}>
                        <div className="mb-4 flex items-center gap-2.5 sm:mb-6">
                            <svg className={`h-5 w-5 ${t.savingsText}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6Z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z" />
                            </svg>
                            <h2 className={`text-lg font-bold sm:text-xl ${t.heading}`}>
                                Expenses by Category
                            </h2>
                        </div>

                        {expenseCategoryData.length > 0 ? (
                            <div className="h-[280px] w-full sm:h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={expenseCategoryData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={90}
                                            label
                                        >
                                            {expenseCategoryData.map((entry, index) => (
                                                <Cell
                                                    key={entry.name}
                                                    fill={[
                                                        "#6366f1",
                                                        "#10b981",
                                                        "#f59e0b",
                                                        "#ef4444",
                                                        "#06b6d4",
                                                        "#a855f7"
                                                    ][index % 6]}
                                                />
                                            ))}
                                        </Pie>

                                        <Tooltip
                                            contentStyle={t.tooltipStyle}
                                            formatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`}
                                        />

                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className={`flex h-[280px] items-center justify-center text-sm sm:h-[300px] ${t.muted}`}>
                                No expense data available.
                            </div>
                        )}
                    </div>

                    {/* Monthly Bar Chart */}
                    <div className={`min-w-0 rounded-2xl border p-5 transition-all duration-200 sm:p-6 lg:col-span-3 ${t.card}`}>
                        <div className="mb-4 flex items-center gap-2.5 sm:mb-6">
                            <svg className={`h-5 w-5 ${t.incomeText}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
                            </svg>
                            <h2 className={`text-lg font-bold sm:text-xl ${t.heading}`}>
                                Monthly Financial Trends
                            </h2>
                        </div>

                        {monthlyData.length > 0 ? (
                            <div className="h-[280px] w-full sm:h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={monthlyData}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke={t.chartGrid}
                                        />

                                        <XAxis
                                            dataKey="month"
                                            stroke={t.chartAxis}
                                            fontSize={12}
                                        />

                                        <YAxis
                                            stroke={t.chartAxis}
                                            fontSize={12}
                                        />

                                        <Tooltip
                                            contentStyle={t.tooltipStyle}
                                            formatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`}
                                        />

                                        <Legend />

                                        <Bar
                                            dataKey="income"
                                            name="Income"
                                            fill="#10b981"
                                            radius={[5, 5, 0, 0]}
                                        />

                                        <Bar
                                            dataKey="expenses"
                                            name="Expenses"
                                            fill="#ef4444"
                                            radius={[5, 5, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className={`flex h-[280px] items-center justify-center text-sm sm:h-[300px] ${t.muted}`}>
                                No monthly data available.
                            </div>
                        )}
                    </div>

                </section>

                {/* Transactions Section */}
                <section className={`rounded-2xl border p-5 transition-all duration-200 sm:p-6 ${t.card}`}>

                    {/* Heading */}
                    <div className="mb-5 flex flex-col justify-between gap-2 sm:mb-6 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-2.5">
                            <svg className={`h-5 w-5 ${t.savingsText}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                            </svg>
                            <h2 className={`text-lg font-bold sm:text-xl ${t.heading}`}>
                                Transactions
                            </h2>
                        </div>
                        <p className={`text-xs sm:text-sm ${t.muted}`}>
                            Showing {filteredTransactions.length} of {transactions.length} transactions
                        </p>
                    </div>

                    {/* Filters */}
                    <div className={`mb-6 flex flex-col gap-3 border-b pb-6 lg:flex-row lg:items-center ${t.headerBorder}`}>

                        {/* Search */}
                        <div className="relative flex-1">
                            <svg
                                className={`pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 ${t.muted}`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search transaction..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className={`w-full rounded-xl border py-2.5 pr-4 pl-10 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${t.input}`}
                            />
                        </div>

                        {/* Filter Controls */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex lg:items-center">
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className={`w-full cursor-pointer rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 lg:w-40 ${t.select}`}
                            >
                                <option value="All">All Categories</option>
                                <option value="Income">Income</option>
                                <option value="Food">Food</option>
                                <option value="Bills">Bills</option>
                                <option value="Shopping">Shopping</option>
                            </select>

                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className={`w-full cursor-pointer rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 lg:w-40 ${t.select}`}
                            >
                                <option value="date">Sort by Date</option>
                                <option value="amount">Sort by Amount</option>
                                <option value="category">Sort by Category</option>
                            </select>

                            <button
                                type="button"
                                onClick={() =>
                                    setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                                }
                                className={`group flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all duration-200 active:scale-95 lg:w-auto ${t.secondaryBtn}`}
                            >
                                {sortOrder === "asc" ? (
                                    <svg className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" />
                                    </svg>
                                ) : (
                                    <svg className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3" />
                                    </svg>
                                )}
                                <span>
                                    {sortOrder === "asc" ? "Ascending" : "Descending"}
                                </span>
                            </button>
                        </div>

                    </div>

                    {/* Mobile Card List (visible below md) */}
                    <div className="space-y-3 md:hidden">
                        {filteredTransactions.length > 0 ? (
                            filteredTransactions.map((transaction) => (
                                <div
                                    key={transaction._id}
                                    className={`rounded-xl border p-4 transition-all duration-200 ${t.subCard}`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <h3 className={`truncate font-medium ${t.heading}`}>
                                                {transaction.title}
                                            </h3>
                                            <div className={`mt-1 flex flex-wrap items-center gap-2 text-xs ${t.muted}`}>
                                                <span className={`rounded-md px-2 py-0.5 ${t.badge}`}>
                                                    {transaction.category}
                                                </span>
                                                <span>
                                                    {new Date(transaction.date).toLocaleDateString("en-IN", {
                                                        day: "2-digit",
                                                        month: "short",
                                                        year: "numeric"
                                                    })}
                                                </span>
                                            </div>
                                        </div>

                                        <span
                                            className={`shrink-0 text-sm font-semibold ${
                                                transaction.type === "income"
                                                    ? t.incomeText
                                                    : t.expenseText
                                            }`}
                                        >
                                            {transaction.type === "income" ? "+" : "-"}
                                            ₹{transaction.amount.toLocaleString("en-IN")}
                                        </span>
                                    </div>

                                    <div className={`mt-3 flex justify-end border-t pt-2.5 ${t.headerBorder}`}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedTransaction(transaction)
                                                setShowDeleteModal(true)
                                            }}
                                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-150 active:scale-95 ${t.deleteBtn}`}
                                        >
                                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                            </svg>
                                            <span>Delete</span>
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className={`py-10 text-center text-sm ${t.muted}`}>
                                No transactions found.
                            </p>
                        )}
                    </div>

                    {/* Desktop Transactions Table (visible md and up) */}
                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-[600px] text-left">
                            <thead>
                                <tr className={`border-b text-xs uppercase tracking-wider ${t.headerBorder} ${t.muted}`}>
                                    <th className="pb-4 font-medium">Transaction</th>
                                    <th className="pb-4 font-medium">Category</th>
                                    <th className="pb-4 font-medium">Date</th>
                                    <th className="pb-4 text-right font-medium">Amount</th>
                                    <th className="pb-4 text-right font-medium">Action</th>
                                </tr>
                            </thead>

                            <tbody className={`divide-y ${t.divide}`}>
                                {filteredTransactions.length > 0 ? (
                                    filteredTransactions.map((transaction) => (
                                        <tr
                                            key={transaction._id}
                                            className={`transition-colors duration-150 ${t.rowHover}`}
                                        >
                                            <td className={`py-4 pr-4 font-medium ${t.heading}`}>
                                                {transaction.title}
                                            </td>

                                            <td className="py-4 pr-4">
                                                <span className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-medium ${t.badge}`}>
                                                    {transaction.category}
                                                </span>
                                            </td>

                                            <td className={`whitespace-nowrap py-4 pr-4 text-sm ${t.muted}`}>
                                                {new Date(transaction.date).toLocaleDateString("en-IN", {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric"
                                                })}
                                            </td>

                                            <td
                                                className={`whitespace-nowrap py-4 text-right font-semibold ${
                                                    transaction.type === "income"
                                                        ? t.incomeText
                                                        : t.expenseText
                                                }`}
                                            >
                                                {transaction.type === "income" ? "+" : "-"}
                                                ₹{transaction.amount.toLocaleString("en-IN")}
                                            </td>

                                            <td className="whitespace-nowrap py-4 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedTransaction(transaction)
                                                        setShowDeleteModal(true)
                                                    }}
                                                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-all duration-150 active:scale-95 ${t.deleteBtn}`}
                                                >
                                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                                    </svg>
                                                    <span>Delete</span>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="5"
                                            className={`py-12 text-center text-sm ${t.muted}`}
                                        >
                                            No transactions found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                </section>

                {/* Footer */}
                <footer className={`pb-4 text-center text-xs sm:text-sm ${t.subtle}`}>
                    Logged in as {user.email}
                </footer>

            </div>

            {/* Add Transaction Modal */}
            {showModal && (
                <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm ${t.modalBackdrop}`}>
                    <div className={`max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border p-5 shadow-2xl sm:p-6 ${t.card}`}>

                        <div className="mb-6 flex items-center justify-between">
                            <h2 className={`text-xl font-bold ${t.heading}`}>
                                Add {transactionType === "income" ? "Income" : "Expense"}
                            </h2>

                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                aria-label="Close modal"
                                className={`cursor-pointer rounded-lg p-1.5 transition-all duration-150 hover:rotate-90 active:scale-95 ${t.modalClose}`}
                            >
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleAddTransaction} className="space-y-4">
                            <div>
                                <label className={`mb-2 block text-sm font-medium ${t.muted}`}>
                                    Title
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData({
                                        ...formData,
                                        title: e.target.value
                                    })}
                                    placeholder="e.g. Monthly Salary"
                                    className={`w-full rounded-xl border p-3 text-sm outline-none transition focus:border-indigo-500 ${t.input}`}
                                />
                            </div>

                            <div>
                                <label className={`mb-2 block text-sm font-medium ${t.muted}`}>
                                    Category
                                </label>
                                <select
                                    required
                                    value={formData.category}
                                    onChange={(e) => setFormData({
                                        ...formData,
                                        category: e.target.value
                                    })}
                                    className={`w-full cursor-pointer rounded-xl border p-3 text-sm outline-none transition focus:border-indigo-500 ${t.input}`}
                                >
                                    <option value="" disabled>
                                        Select Category
                                    </option>
                                    <option value="Income">Income</option>
                                    <option value="Food">Food</option>
                                    <option value="Bills">Bills</option>
                                    <option value="Shopping">Shopping</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={`mb-2 block text-sm font-medium ${t.muted}`}>
                                        Amount (₹)
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="0.01"
                                        step="0.01"
                                        value={formData.amount}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            amount: e.target.value
                                        })}
                                        placeholder="Enter amount"
                                        className={`w-full rounded-xl border p-3 text-sm outline-none transition focus:border-indigo-500 ${t.input}`}
                                    />
                                </div>

                                <div>
                                    <label className={`mb-2 block text-sm font-medium ${t.muted}`}>
                                        Date
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={formData.date}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            date: e.target.value
                                        })}
                                        className={`w-full rounded-xl border p-3 text-sm outline-none transition focus:border-indigo-500 ${t.input}`}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className={`mt-2 w-full cursor-pointer rounded-xl py-3 font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${
                                    transactionType === "income"
                                        ? "bg-emerald-600 hover:bg-emerald-500 hover:shadow-emerald-600/25"
                                        : "bg-red-600 hover:bg-red-500 hover:shadow-red-600/25"
                                }`}
                            >
                                {submitting ? "Saving..." : "Save Transaction"}
                            </button>
                        </form>

                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && selectedTransaction && (
                <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm ${t.modalBackdrop}`}>
                    <div className={`max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border p-5 shadow-2xl sm:p-6 ${t.card}`}>

                        {/* Header */}
                        <div className="mb-5 flex items-center justify-between">
                            <h2 className={`text-xl font-bold ${t.heading}`}>
                                Delete Transaction
                            </h2>

                            <button
                                type="button"
                                onClick={() => {
                                    if (deleting) return
                                    setShowDeleteModal(false)
                                    setSelectedTransaction(null)
                                }}
                                disabled={deleting}
                                aria-label="Close modal"
                                className={`cursor-pointer rounded-lg p-1.5 transition-all duration-150 hover:rotate-90 active:scale-95 disabled:opacity-50 ${t.modalClose}`}
                            >
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Transaction Details */}
                        <div className={`mb-5 rounded-xl border p-4 ${t.subCard}`}>
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h3 className={`truncate font-semibold ${t.heading}`}>
                                        {selectedTransaction.title}
                                    </h3>
                                    <p className={`mt-1 text-sm ${t.muted}`}>
                                        {selectedTransaction.category}
                                    </p>
                                </div>

                                <span
                                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                        selectedTransaction.type === "income"
                                            ? isDark
                                                ? "bg-emerald-500/20 text-emerald-400"
                                                : "bg-emerald-100 text-emerald-700"
                                            : isDark
                                                ? "bg-red-500/20 text-red-400"
                                                : "bg-red-100 text-red-700"
                                    }`}
                                >
                                    {selectedTransaction.type}
                                </span>
                            </div>

                            <div className={`mt-4 border-t pt-3 ${t.headerBorder}`}>
                                <p className={`text-xs ${t.muted}`}>
                                    Transaction Amount
                                </p>

                                <p
                                    className={`mt-1 text-2xl font-bold ${
                                        selectedTransaction.type === "income"
                                            ? t.incomeText
                                            : t.expenseText
                                    }`}
                                >
                                    ₹{Number(selectedTransaction.amount).toLocaleString("en-IN")}
                                </p>

                                <p className={`mt-2 text-xs ${t.subtle}`}>
                                    {new Date(selectedTransaction.date).toLocaleDateString("en-IN")}
                                </p>
                            </div>
                        </div>

                        {/* Warning */}
                        <div className={`mb-6 flex items-start gap-3 rounded-xl border p-3.5 ${t.modalWarning}`}>
                            <svg
                                className={`mt-0.5 h-5 w-5 shrink-0 ${t.expenseText}`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                                />
                            </svg>

                            <p className="text-sm">
                                Are you sure you want to delete this transaction? This action cannot be undone.
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col-reverse gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowDeleteModal(false)
                                    setSelectedTransaction(null)
                                }}
                                disabled={deleting}
                                className={`flex-1 cursor-pointer rounded-xl border px-4 py-3 text-sm font-semibold transition-all duration-150 active:scale-95 disabled:opacity-50 ${t.modalCancel}`}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleDeleteTransaction}
                                disabled={deleting}
                                className="flex-1 cursor-pointer rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-500 hover:shadow-lg hover:shadow-red-600/25 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {deleting ? "Deleting..." : "Delete Transaction"}
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    )
}

export default UserDashboard
