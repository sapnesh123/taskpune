import express from "express";

import adminRoutes from "./routes/adminRoutes.js";
import sellerRoutes from "./routes/sellerRoutes.js";

const router = express.Router();

router.use("/admin", adminRoutes);
router.use("/seller", sellerRoutes);

export default router;