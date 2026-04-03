import { Router } from "express";
import {
  deleteUser,
  getUserData,
  shareProfileLink,
  updateData,
} from "./user.service.js";
import { auth } from "../../common/middleware/auth.js";
import { SuccessResponse } from "../../common/index.js";
import { extensions, multer_local } from "../../common/middleware/multer.js";

const router = Router();

router.get("/get-url-profile", auth, async (req, res) => {
  let userUrl = await shareProfileLink(req.userId);
  SuccessResponse({ res, message: "User URL", status: 201, data: userUrl });
});

router.get("/get-user-data", auth, async (req, res) => {
  let userData = await getUserData(req.body, req.userId);
  SuccessResponse({ res, message: "User Data", status: 201, data: userData });
});

router.put(
  "/update-user",
  multer_local({ allowedExtensions: extensions.image }).single("image"),
  auth,
  async (req, res) => {
    let updatedData = await updateData(req.body, req.userId, req.file);
    SuccessResponse({
      res,
      message: "User Updated",
      status: 201,
      data: updatedData,
    });
  },
);

router.delete("/delete-user", auth, async (req, res) => {
  let deletedUser = await deleteUser(req.userId);
  SuccessResponse({
    res,
    message: "User Deleted",
    status: 201,
    data: deletedUser,
  });
});

export default router;
