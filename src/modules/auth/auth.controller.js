import Router from "express";
import { getUserById, login, signup } from "./auth.service.js";
import { SuccessResponse } from "../../common/utilities/response/success.response.js";
import { auth } from "../../common/middleware/auth.js";

const router = Router();

router.post("/signup", async (req, res) => {
  let userData = await signup(req.body);
  SuccessResponse({ res, message: "User Added", status: 201, data: userData });
});

router.post("/login", async (req, res) => {
  let userData = await login(req.body);
  console.log(userData);
  SuccessResponse({
    res,
    message: "User Logged in successfully",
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

router.get("/generate-access-token", auth, async (req, res) => {
  let { authorization } = req.headers;
  let accessToken = await generateAccessToken(authorization);
  SuccessResponse({
    res,
    message: "Access Token",
    status: 200,
    data: accessToken,
  });
});

export default router;
