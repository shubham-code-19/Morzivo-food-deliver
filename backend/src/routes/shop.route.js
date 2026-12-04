import express from "express";
import { createShop, editShop } from "../controllers/shop.controller.js";
import isAuth from "../middleware/isAuth.js";
import { upload } from "../middleware/multer.js";

const router = express.Router();

router.post("/create", isAuth, upload.single("image"), createShop);
router.put("/edit", isAuth, upload.single("image"), editShop);

export default router;