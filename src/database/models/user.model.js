import mongoose from "mongoose";
import { GenderEnums } from "../../common/index.js";
import { ProviderEnums } from "../../common/index.js";
import { roleEnums } from "../../common/index.js";

const userSchema = mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    minLength: 2,
    maxLength: 20,
  },
  lastName: {
    type: String,
    required: true,
    minLength: 2,
    maxLength: 20,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  // Trying to make the user store the image (failed)
  // img:
  // {
  //       data: Buffer,
  //       contentType: String
  // },
  password: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
  },
  DOB: {
    type: Date,
  },
  gender: {
    type: String,
    enum: Object.values(GenderEnums),
    default: GenderEnums.Male,
  },
  provider: {
    type: String,
    enum: Object.values(ProviderEnums),
    default: ProviderEnums.System,
  },
  role: {
    type: String,
    enum: Object.values(roleEnums),
    default: roleEnums.User,
  },
});

userSchema
  .virtual("userName")
  .set(function (values) {
    let [firstName, lastName] = values.split(" ");
    this.firstName = firstName;
    this.lastName = lastName;
  })
  .get(function () {
    return `${this.firstName} ${this.lastName}`;
  });

export const userModel = mongoose.model("users", userSchema);
