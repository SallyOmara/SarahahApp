import Router from "express";
import { SuccessResponse } from "../../common/index.js";
import {
  deleteMsg,
  getAllMsgs,
  getMsgById,
  sendMsg,
} from "./message.service.js";
import { auth } from "../../common/middleware/auth.js";
import { extensions, multer_local } from "../../common/middleware/multer.js";

const router = Router();

router.post(
  "/send-msg/:id",
  multer_local({ allowedExtensions: extensions.image }).single("image"),
  async (req, res) => {
    let msgData = await sendMsg(req.body, req.params.id, req.file);
    SuccessResponse({
      res,
      message: "Message sent",
      status: 200,
      data: msgData,
    });
  },
);

router.get("/get-all-msgs", auth, async (req, res) => {
  let msgsData = await getAllMsgs(req.userId);
  SuccessResponse({
    res,
    message: "Messages Data",
    status: 200,
    data: msgsData,
  });
});

router.get("/get-msg-by-id/:id", auth, async (req, res) => {
  let msgData = await getMsgById(req.userId, req.params.id);
  SuccessResponse({
    res,
    message: "Message Data",
    status: 200,
    data: msgData,
  });
});

router.delete("/delete-msg/:id", auth, async (req, res) => {
  let deletedMsg = await deleteMsg(req.userId, req.params.id);
  SuccessResponse({
    res,
    message: "Message Deleted",
    status: 200,
    data: deletedMsg,
  });
});

export default router;
