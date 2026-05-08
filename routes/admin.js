// src/routes/adminRoutes.js

import express from "express";
import { adminLogin } from "../controller/admin.js";

const router = express.Router();

router.post("/login", adminLogin);

export default router;