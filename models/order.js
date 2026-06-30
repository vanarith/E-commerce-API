const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    items: [
        {
            productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
            quantity: Number,
            size: String,
            color: String,
            price: Number
        }
    ],
    totalAmount: { type: Number, required: true },
    deliveryAddress: { type: String, required: true },
    paymentMethod: { type: String, required: true },
    status: { type: String, default: "Pending" }
}, { timestamps: true });

// This creates the actual MongoDB database collection!
module.exports = mongoose.model("Order", orderSchema);