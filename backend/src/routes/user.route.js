import express from "express";
import { getCurrentUser } from "../controllers/user.contoller.js";

const route = express.Router();

route.get("/get-user", getCurrentUser);
// route.put("/update-user", updateUser);
// route.delete("/delete-user", deleteUser);

export default route;
