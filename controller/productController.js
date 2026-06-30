const Product = require("../models/product");

// 1. Create a new clothing item
exports.createProduct = async (req, res) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json({ success: true, data: product });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// 2. Get all clothing items
exports.getAllProducts = async (req, res) => {
    try {
        // This includes the cool filtering feature!
        const query = req.query.department ? { department: req.query.department } : {};
        
        const products = await Product.find(query);
        res.status(200).json({ success: true, count: products.length, data: products });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};