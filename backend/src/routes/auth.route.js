import express from "express";

import { signUp, signIn, signOut,sendOtp,verifyotp,resetPassword,googleAuth } from "../controllers/auth.controller.js";
const route = express.Router();

route.post("/signup", signUp);
route.post("/signin", signIn);
route.get("/signout", signOut);
route.post("/send-otp", sendOtp);
route.post("/verify-otp", verifyotp);
route.post("/reset-password", resetPassword);
route.post("/google-auth", googleAuth);

export default route;
