const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth"); 
const Order = require("../models/order"); // 👈 Added this so we can save the order to MongoDB!

const { PAYPAL_CLIENT_ID, PAYPAL_SECRET } = process.env;
const PAYPAL_API = "https://api-m.sandbox.paypal.com"; // Sandbox URL

// Helper function to get a temporary PayPal VIP Pass
async function generateAccessToken() {
    const authKey = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_SECRET}`).toString("base64");
    
    const response = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
        method: "POST",
        body: "grant_type=client_credentials",
        headers: {
            Authorization: `Basic ${authKey}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
    });
    
    const data = await response.json();
    return data.access_token;
}

// 🚀 ROUTE 1: Create a Payment Link (Flutter calls this first)
router.post("/create-payment", auth, async (req, res) => {
    try {
        const { totalAmount } = req.body; 
        const accessToken = await generateAccessToken();

        const response = await fetch(`${PAYPAL_API}/v2/checkout/orders`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
                intent: "CAPTURE",
                purchase_units: [{
                    amount: {
                        currency_code: "USD",
                        value: totalAmount.toString(), 
                    },
                }],
                application_context: {
                    return_url: "http://localhost:5000/api/paypal/success",
                    cancel_url: "http://localhost:5000/api/paypal/cancel",
                }
            }),
        });

        const order = await response.json();
        const approvalLink = order.links.find(link => link.rel === "approve").href;

        res.status(200).json({ url: approvalLink, orderId: order.id });

    } catch (error) {
        console.error("🚨 PayPal Create Error:", error);
        res.status(500).json({ message: "Failed to create PayPal link" });
    }
});

// 🚀 ROUTE 2: Capture the Money & Save the Order (Flutter calls this last)
router.post("/capture-payment", auth, async (req, res) => {
    try {
        const { paypalOrderId, items, totalAmount, deliveryAddress } = req.body; 
        const accessToken = await generateAccessToken();

        // 1. Tell PayPal to officially CAPTURE the money
        const response = await fetch(`${PAYPAL_API}/v2/checkout/orders/${paypalOrderId}/capture`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
        });

        const captureData = await response.json();

        // 2. Check if the payment was actually successful
        if (captureData.status === "COMPLETED") {
            
            // 3. The money is yours! Save the order to MongoDB
            const newOrder = new Order({
                userId: req.user.id,
                items: items,
                totalAmount: totalAmount,
                deliveryAddress: deliveryAddress,
                paymentMethod: "PayPal",
                status: "Paid" // 👈 Mark it as PAID!
            });

            await newOrder.save();
            res.status(200).json({ message: "Payment successful! Order saved.", order: newOrder });
            
        } else {
            res.status(400).json({ message: "Payment failed or was canceled." });
        }

    } catch (error) {
        console.error("🚨 PayPal Capture Error:", error);
        res.status(500).json({ message: "Failed to capture payment" });
    }
});

module.exports = router;