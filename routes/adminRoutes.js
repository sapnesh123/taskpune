import express from "express";
import { adminLogin, createSeller, getSellers } from "../controller/admin.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.post("/login", adminLogin);
router.post("/seller", verifyToken(["admin"]), createSeller);
router.get("/sellers", verifyToken(["admin"]), getSellers);

export default router;
