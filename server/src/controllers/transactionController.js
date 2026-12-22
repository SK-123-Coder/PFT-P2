import Transaction from "../models/Transaction.js"

// CREATE TRANSACTION
export const createTransaction = async (req, res) => {
    try {
        const { title, category, date, amount, type } = req.body

        const transaction = await Transaction.create({
            title,
            category,
            date,
            amount,
            type,
            user: req.user._id
        })

        return res.status(201).json({
            success: true,
            transaction
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create transaction.",
            error: error.message
        })
    }
}


// GET ALL LOGGED-IN USER TRANSACTIONS
export const getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find({
            user: req.user._id
        }).sort({ date: -1 })

        return res.status(200).json({
            success: true,
            count: transactions.length,
            transactions
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch transactions.",
            error: error.message
        })
    }
}


// GET SINGLE TRANSACTION
export const getTransactionById = async (req, res) => {
    try {
        const transaction = await Transaction.findOne({
            _id: req.params.id,
            user: req.user._id
        })

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found."
            })
        }

        return res.status(200).json({
            success: true,
            transaction
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch transaction.",
            error: error.message
        })
    }
}


// UPDATE TRANSACTION
export const updateTransaction = async (req, res) => {
    try {
        const { title, category, date, amount, type } = req.body

        // Only allow these fields to be updated
        const updates = {}

        if (title !== undefined) updates.title = title
        if (category !== undefined) updates.category = category
        if (date !== undefined) updates.date = date

        if (amount !== undefined) {
            if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Amount must be greater than zero."
                })
            }

            updates.amount = Number(amount)
        }

        if (type !== undefined) {
            if (!["income", "expense"].includes(type)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid transaction type."
                })
            }

            updates.type = type
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update."
            })
        }

        const transaction = await Transaction.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        )

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found."
            })
        }

        return res.status(200).json({
            success: true,
            message: "Transaction updated successfully.",
            transaction
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update transaction.",
            error: error.message
        })
    }
}


// DELETE TRANSACTION
export const deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        })

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found."
            })
        }

        return res.status(200).json({
            success: true,
            message: "Transaction deleted successfully."
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete transaction.",
            error: error.message
        })
    }
}