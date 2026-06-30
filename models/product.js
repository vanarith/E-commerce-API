const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    department: { type: String, enum: ['Men', 'Women', 'Kids', 'Unisex'], required: true },
    category: { type: String, required: true },
    sizes: [{ type: String, enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] }],
    colors: [{ type: String }],
    material: { type: String },
    stock: { type: Number, default: 0 },
    imageUrls: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);