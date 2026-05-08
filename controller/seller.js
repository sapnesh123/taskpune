import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import PDFDocument from "pdfkit";
import Seller from "../model/Seller.js";
import Product from "../model/Product.js";

export const sellerLogin = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required" });
        }

        const seller = await Seller.findOne({ email });
        if (!seller) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        const isMatch = await bcrypt.compare(password, seller.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }

        const token = jwt.sign(
            { id: seller._id, role: "seller" },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            success: true,
            message: "Seller login successful",
            token,
            role: "seller",
            seller: { id: seller._id, name: seller.name, email: seller.email },
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error", error: error.message });
    }
};

export const addProduct = async (req, res) => {
    try {
        const { name, description, brands } = req.body || {};

        if (!name || !description || !brands || !Array.isArray(brands)) {
            return res.status(400).json({ success: false, message: "Invalid product details" });
        }

        const newProduct = new Product({
            seller: req.user.id,
            name,
            description,
            brands,
        });

        await newProduct.save();

        return res.status(201).json({ success: true, message: "Product added successfully", data: newProduct });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error", error: error.message });
    }
};

export const getProducts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const products = await Product.find({ seller: req.user.id }).skip(skip).limit(limit);
        const total = await Product.countDocuments({ seller: req.user.id });

        return res.status(200).json({
            success: true,
            data: products,
            pagination: {
                total,
                page,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error", error: error.message });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findOne({ _id: id, seller: req.user.id });
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found or unauthorized to delete" });
        }

        await Product.deleteOne({ _id: id });

        return res.status(200).json({ success: true, message: "Product deleted successfully" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error", error: error.message });
    }
};

export const viewProductPdf = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findOne({ _id: id, seller: req.user.id });
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found or unauthorized" });
        }

        const doc = new PDFDocument();

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `inline; filename="product-${product._id}.pdf"`);

        doc.pipe(res);

        doc.fontSize(20).text(`Product Name: ${product.name}`, { underline: true });
        doc.moveDown();
        doc.fontSize(14).text(`Description: ${product.description}`);
        doc.moveDown();

        doc.fontSize(16).text("Brands:");
        doc.moveDown();

        let totalPrice = 0;

        product.brands.forEach((brand, index) => {
            totalPrice += brand.price;
            doc.fontSize(12).text(`--- Brand ${index + 1} ---`);
            doc.text(`Name: ${brand.name}`);
            doc.text(`Detail: ${brand.detail}`);
            doc.text(`Image Path/URL: ${brand.image}`);
            doc.text(`Price: $${brand.price}`);
            doc.moveDown();
        });

        doc.fontSize(16).text(`Total Price: $${totalPrice}`, { underline: true, bold: true });

        doc.end();
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error", error: error.message });
    }
};
