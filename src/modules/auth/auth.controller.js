import Router from "express";
import {
  forgotPassword,
  generateAccessToken,
  getUserById,
  login,
  logout,
  resetPassword,
  sendOtpAgain,
  signup,
  signupGoogle,
  twoStepVerification,
  verifyOtp,
} from "./auth.service.js";
import { SuccessResponse } from "../../common/utilities/response/success.response.js";
import { auth } from "../../common/middleware/auth.js";
import { validation } from "../../common/utilities/validation.js";
import { fileSchema, loginSchema, signupSchema } from "./auth.validation.js";
import { extensions, multer_local } from "../../common/middleware/multer.js";
import { BadRequestException } from "../../common/index.js";

const router = Router();

router.post(
  "/signup",
  multer_local({ allowedExtensions: extensions.image }).single("image"),
  validation(signupSchema, fileSchema),
  async (req, res) => {
    console.log(req.body);

    let userData = await signup(req.body, req.file);
    SuccessResponse({
      res,
      message: "User Added",
      status: 201,
      data: userData,
    });
  },
);

router.post("/signup/gmail", async (req, res) => {
  const data = await signupGoogle(req.body);
  SuccessResponse({
    res,
    message: "User Added",
    status: 201,
    data,
  });
});

router.post("/verify-otp", async (req, res) => {
  let data = await verifyOtp(req.body);
  if (data) {
    SuccessResponse({
      res,
      message: "OTP Verified",
      status: 200,
      data,
    });
  } else {
    return BadRequestException({ message: "Invalid OTP" });
  }
});

router.post("/send-otp-again", async (req, res) => {
  let data = await sendOtpAgain(req.body);
  if (data) {
    SuccessResponse({
      res,
      message: "OTP Sent Again",
      status: 200,
      data,
    });
  } else {
    return BadRequestException({ message: "Invalid OTP" });
  }
});

router.post("/two-step-verification", auth, async (req, res) => {
  let data = await twoStepVerification(req.userId);
  SuccessResponse({
    res,
    message: "OTP Sent",
    status: 200,
    data,
  });
});

router.post("/verify-two-step-otp", async (req, res) => {
  let data = await verifyTwoStepOtp(req.userId, req.body.code);
  SuccessResponse({
    res,
    message: "Two-Step OTP Verified",
    status: 200,
    data,
  });
});

router.post("/disable-two-step-verification", auth, async (req, res) => {
  let data = await disableTwoStepVerification(req.userId);
  SuccessResponse({
    res,
    message: "Two-Step Verification Disabled",
    status: 200,
    data,
  });
});

router.post("/login", validation(loginSchema), async (req, res) => {
  let userData = await login(req.body);
  SuccessResponse({
    res,
    message: "User Logged in successfully",
    status: 200,
    data: userData,
  });
});

router.post("/login-confirmation", async (req, res) => {
  let userData = await loginConfirmation(req.body);
  SuccessResponse({
    res,
    message: "Login Confirmed",
    status: 200,
    data: userData,
  });
});

router.get("/get-user-by-id", auth, async (req, res) => {
  let userData = await getUserById(req.userId);
  SuccessResponse({
    res,
    message: "User Data",
    status: 200,
    data: userData,
  });
});

router.get("/generate-access-token", async (req, res) => {
  let { authorization } = req.headers;
  let [flag, token] = authorization.split(" ");
  let accessToken = await generateAccessToken(token);
  console.log(accessToken);

  SuccessResponse({
    res,
    message: "Access Token",
    status: 200,
    data: accessToken,
  });
});

router.post("/logout", auth, async (req, res) => {
  await logout(req);
  SuccessResponse({
    res,
    message: "Logged out successfully",
    status: 200,
  });
});

router.post("/forgot-password", async (req, res) => {
  let data = await forgotPassword(req.body);
  SuccessResponse({
    res,
    message: "OTP sent",
    status: 200,
    data,
  });
});

router.put("/reset-password", async (req, res) => {
  let data = await resetPassword(req.body);
  SuccessResponse({
    res,
    message: "Password Updated",
    status: 200,
    data,
  });
});

export default router;
