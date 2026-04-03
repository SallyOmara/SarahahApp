import { env } from "../../../config/index.js";
import { BadRequestException } from "../../common/index.js";
import {
  findById,
  findOne,
  findOneAndDelete,
  findOneAndUpdate,
  insertOne,
} from "../../database/database.service.js";
import { userModel } from "../../database/index.js";

export const shareProfileLink = async (userId) => {
  let userData = await findById({ model: userModel, id: userId });
  console.log(userData);

  if (!userData) {
    throw BadRequestException({ message: "User not found" });
  } else {
    let url = `${env.baseUrl}/${userData.shareProfileName}`;
    console.log(url);

    return url;
  }
};

export const getUserData = async (data, userId) => {
  let { shareProfileLink } = data;
  let shareProfileName = shareProfileLink.split("/")[3];
  let userData = await findOne({
    model: userModel,
    filter: { shareProfileName },
    select: "firstName lastName email _id",
  });
  if (!userData) {
    throw BadRequestException({ message: "User not found" });
  }
  let updateCounter;
  if (userId != userData._id) {
    updateCounter = await findOneAndUpdate({
      model: userModel,
      filter: { _id: userData._id },
      update: { $inc: { viewCount: 1 } },
      options: { new: true },
    });
  }
  console.log(updateCounter);
  return userData;
};

export const updateData = async (data, userId, file) => {
  let existUser = await findById({ model: userModel, id: userId });
  if (!existUser) {
    throw BadRequestException({ message: "User not found" });
  }
  let image = file ? `${env.baseUrl}/${file.path}` : existUser.image;
  image ? (data.image = image) : null;
  let updatedData = await findOneAndUpdate({
    model: userModel,
    filter: { _id: userId },
    update: data,
    options: { new: true },
  });
  if (!updatedData) {
    throw BadRequestException({ message: "Failed to update user data" });
  }
  return updatedData;
};

export const deleteUser = async (userId) => {
  let existUser = await findById({ model: userModel, id: userId });
  if (!existUser) {
    throw BadRequestException({ message: "User not found" });
  }
  let deletedUser = await findOneAndDelete({
    model: userModel,
    filter: { _id: userId },
  });
  if (!deletedUser) {
    throw BadRequestException({ message: "Failed to delete user" });
  }
  return deletedUser;
};
