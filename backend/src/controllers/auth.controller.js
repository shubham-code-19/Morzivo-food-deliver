import User from "../models/user.models.js";
import bcrypt from "bcryptjs";
import genToken from "../utils/generateToken.js";
const signUp = async (req, res) => {
  try {
    const { fullName, email, password, mobile, role } = req.body || {};

    if (!fullName || !email || !password || !mobile) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }
    const isExistingUser = await User.findOne({ email });
    if (isExistingUser) {
      return res
        .status(409)
        .json({ success: false, message: "User already exists" });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }
    if (mobile.toString().length !== 10) {
      return res.status(400).json({
        success: false,
        message: "Mobile number must be 10 digits long",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      mobile,
      role,
    });
    const token = genToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    const userData = user.toObject();
    delete userData.password;

    res.status(201).json({
      success: true,
      message: "user registered successfully",
      data: userData,
    });
  } catch (error) {
    console.error("Create user error:", error);

    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const signIn = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide both email and password",
      });
    }
    const isExistingUser = await User.findOne({ email });
    if (!isExistingUser) {
      return res
        .status(404)
        .json({ success: false, message: "Invalid email or password" });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      isExistingUser.password,
    );
    if (!isPasswordValid) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    const token = genToken(isExistingUser._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const userData = isExistingUser.toObject();

    delete userData.password;

    res
      .status(200)
      .json({ success: true, message: "Login successfully", data: userData });
  } catch (error) {
    console.error("Login user error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const signOut = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export { signUp, signIn, signOut };
