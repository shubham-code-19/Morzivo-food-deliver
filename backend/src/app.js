import express from "express"
import cookieParser from "cookie-parser";
import authRoute from "./routes/auth.route.js"
import userRoute from "./routes/user.route.js"
import cors from "cors"
import isAuth from "./middleware/isAuth.js";

const app=express();

app.use(cookieParser());
app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(cors({
    origin:"http://localhost:3000",
    credentials:true
}))


app.use("/api/auth",authRoute)
app.use("/api/user",isAuth,userRoute)



export default app;