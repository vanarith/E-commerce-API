const express = require("express");
const router = express.Router();
const User = require("../models/user");
const jwt = require("jsonwebtoken");

// --- REGISTER ROUTE ---
router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already registered" });
        }

        const newUser = new User({ username, email, password });
        await newUser.save();
        
        res.status(201).json({ message: "User created successfully!" });
    } catch (err) {
        res.status(500).json({ message: err.message }); 
    }
});

// --- LOGIN ROUTE ---
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "User not found" });
        }

        // 👇 Simple plain-text check since you aren't using bcrypt
        if (user.password !== password) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        // 👇 Create the token (This is what makes the Cart work!)
        const token = jwt.sign(
            { id: user._id }, 
            process.env.JWT_SECRET || "your_secret_key", 
            { expiresIn: "7d" }
        );

        res.status(200).json({
            message: "Login successful!",
            token: token, 
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;