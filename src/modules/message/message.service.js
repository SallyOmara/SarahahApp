import { BadRequestException } from "../../common/index.js";
import {
  findAll,
  findById,
  findOne,
  findOneAndDelete,
  insertOne,
} from "../../database/database.service.js";
import { messageModel, userModel } from "../../database/index.js";
import { env } from "../../../config/index.js";

export const sendMsg = async (data, receiverId, file) => {
  let { message } = data;
  let existedUser = await findById({ model: userModel, id: receiverId });
  console.log(receiverId);
  if (!existedUser) {
    throw BadRequestException("User Not Found");
  }
  let image = "";
  if (file) {
    image = `${env.baseUrl}/${file.path}`;
  }
  let addedMessage = await insertOne({
    model: messageModel,
    data: { message, image, receiverId },
  });
  if (addedMessage) {
    return addedMessage;
  } else {
    throw BadRequestException("failed sending the message");
  }
};

export const getAllMsgs = async (userId) => {
  let existUser = await findById({ model: userModel, id: userId });
  if (!existUser) {
    throw BadRequestException("User Not Found");
  }
  let msgsData = await findAll({
    model: messageModel,
    filter: { receiverId: userId },
  });
  if (!msgsData.length) {
    throw BadRequestException("Messages Not Found");
  }
  return msgsData;
};

export let getMsgById = async (userId, msgId) => {
  let existUser = await findById({ model: userModel, id: userId });
  if (!existUser) {
    throw BadRequestException("User Not Found");
  }
  let msgData = await findById({
    model: messageModel,
    id: msgId,
  });
  if (!msgData) {
    throw BadRequestException("Message Not Found");
  }
  return msgData;
};

export let deleteMsg = async (userId, msgId) => {
  let existUser = await findById({ model: userModel, id: userId });
  if (!existUser) {
    throw BadRequestException("User Not Found");
  }
  let deletedMsg = await findOneAndDelete({
    model: messageModel,
    filter: { _id: msgId, receiverId: userId },
  });
  if (!deletedMsg) {
    throw BadRequestException("Message Not Found");
  }
  return deletedMsg;
};
