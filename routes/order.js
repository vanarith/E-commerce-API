const express = require("express");
const router = express.Router();

// This brings in the Model you just created in Step 1!
const Order = require("../models/order"); 
const auth = require("../middleware/auth"); 

router.post("/", auth, async (req, res) => {
    try {
        const { items, totalAmount, deliveryAddress, paymentMethod } = req.body;

        const newOrder = new Order({
            userId: req.user.id, 
            items: items,
            totalAmount: totalAmount,
            deliveryAddress: deliveryAddress, 
            paymentMethod: paymentMethod, 
            status: "Pending"
        });

        await newOrder.save();
        res.status(201).json({ message: "Order placed successfully!" });
    } catch (err) {
        console.log("🚨 MONGOOSE ERROR:", err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;