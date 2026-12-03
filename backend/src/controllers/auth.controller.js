import User from "../models/user.models.js";
import bcrypt from "bcryptjs";
import genToken from "../utils/generateToken.js";
import { sendOtpMail } from "../utils/mail.js";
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
    if (!isExistingUser.password) {
  return res.status(400).json({
    success: false,
    message: "Please login using Google or set a password first.",
  });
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

const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User does not exist" });
    }
    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    user.resetOtp = otp;
    user.otpExpires = Date.now() + 5 * 60 * 1000;
    user.isOtpVerified = false;

    await user.save();

    await sendOtpMail(email, otp);
    return res.status(200).json({
      success: true,
      message: "otp send successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `send otp error ${error}`,
    });
  }
};

const verifyotp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User does not exist",
      });
    }

    if (
      user.resetOtp !== String(otp) ||
      !user.otpExpires ||
      user.otpExpires.getTime() < Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    user.resetOtp = undefined;
    user.otpExpires = undefined;
    user.isOtpVerified = true;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error) {
    console.log("Verify OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email and new password are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.isOtpVerified) {
      return res.status(400).json({
        success: false,
        message: "OTP verification required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    user.isOtpVerified = false;
    user.resetOtp = undefined;
    user.otpExpires = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    console.log("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const googleAuth = async (req, res) => {
  try {
    const { email, fullName, mobile, role, mode } = req.body || {};

    const user = await User.findOne({ email });

    if (mode === "signin") {
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "Account not found. Please sign up first.",
        });
      }
    }

    if (mode === "signup") {
      if (user) {
        return res.status(409).json({
          success: false,
          message: "Account already exists. Please sign in.",
        });
      }

      const newUser = await User.create({
        fullName,
        email,
        mobile,
        role,
      });

      const token = genToken(newUser._id);

      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.status(201).json({
        success: true,
        message: "Google signup successful",
        data: newUser,
      });
    }


    const token = genToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Google login successful",
      data: user,
    });

  } catch (error) {
    console.log("Google Authentication Error:", error);

    return res.status(500).json({
      success: false,
      message: "Google authentication failed",
    });
  }
};

export {
  signUp,
  signIn,
  signOut,
  sendOtp,
  verifyotp,
  resetPassword,
  googleAuth,
};
