import express from "express";
import isAuth from "../middleware/isAuth.js";
import { upload } from "../middleware/multer.js";
import { addItem, editItem } from "../controllers/item.controller.js";

const router = express.Router();

router.post("/add", isAuth, upload.single("image"), addItem);
router.put("/edit/:itemId", isAuth, upload.single("image"), editItem);

export default router;