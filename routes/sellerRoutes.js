import express from "express";
import {
    sellerLogin,
    addProduct,
    getProducts,
    deleteProduct,
    viewProductPdf,
} from "../controller/seller.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.post("/login", sellerLogin);
router.post("/product", verifyToken(["seller"]), addProduct);
router.get("/products", verifyToken(["seller"]), getProducts);
router.delete("/product/:id", verifyToken(["seller"]), deleteProduct);
router.get("/product/:id/pdf", verifyToken(["seller"]), viewProductPdf);

export default router;
