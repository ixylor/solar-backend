const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Config = require("../config/vars");
const {
  User,
  ProfilePicture,
  Customer,
  Employee,
  OTPModel,
} = require("../models");
const saltRounds = 10;
const {
  IsExists,
  Insert,
  FindOne,
  Find,
  CompressImageAndUpload,
  FindAndUpdate,
  Delete,
  HandleSuccess,
  HandleError,
  HandleServerError,
  Aggregate,
  ValidateEmail,
  PasswordStrength,
  ValidateAlphanumeric,
  ValidateLength,
  ValidateMobile,
  GeneratePassword,
  IsExistsOne,
} = require("./BaseController");

module.exports = {
  Login: async (req, res, next) => {
    try {
      const { email = "", password = "" } = req.body;

      return HandleSuccess(res, userData);
    } catch (err) {
      HandleServerError(res, req, err);
    }
  },
};
