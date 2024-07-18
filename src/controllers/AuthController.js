const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Config = require("../config/vars");
const { User } = require("../models");
const saltRounds = 10;

const { secret, tokenExpiryLimit } = require("../config/vars");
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
  Register: async (req, res, next) => {
    try {
      const { name, phone, email, password, confirmPassword } = req.body;
      if (password == "")
        return HandleError(res, "Please enter the password !");

      if (password !== confirmPassword)
        return HandleError(res, "Password do not match !");

      if (!ValidateEmail(email.trim()))
        return HandleError(
          res,
          "Please enter a valid email id i.e abc@gmail.com"
        );

      let isUserExists = await IsExistsOne({
        model: User,
        where: { email: email },
      });
      if (isUserExists) {
        return HandleError(res, "Email already exists!");
      }
      isUserExists = await IsExistsOne({
        model: User,
        where: { phone },
      });
      if (isUserExists) {
        return HandleError(res, "phone already exists!");
      }
      const password_hash = await bcrypt.hash(password, saltRounds);

      const createUser = await Insert({
        model: User,
        data: { name, email, phone, password: password_hash, role: "Customer" },
      });
      if (!createUser) {
        return HandleError(res, "Failed to Register !");
      }

      return HandleSuccess(res, createUser);
    } catch (error) {
      return HandleServerError(res, req, error);
    }
  },
  Login: async (req, res, next) => {
    try {
      const { email = "", password = "" } = req.body;
      if (!ValidateEmail(email.trim()))
        return HandleError(
          res,
          "Please enter a valid email id i.e abc@gmail.com"
        );
      if (password == "")
        return HandleError(res, "Please enter the password !");
      let isUserExists = await IsExistsOne({
        model: User,
        where: { email: email },
      });
      if (!isUserExists) {
        return HandleError(res, "User doesn't exists!");
      }
      const isPasswordCorrect = await bcrypt.compare(
        password,
        isUserExists.password
      );

      if (!isPasswordCorrect) return HandleError(res, "Incorrect Password!");

      const active_session_refresh_token = GeneratePassword();
      const access_token = jwt.sign(
        {
          id: isUserExists._id,
          email: isUserExists.email,
        },
        secret,
        { expiresIn: tokenExpiryLimit }
      );

      const updateData = await FindAndUpdate({
        model: User,
        where: { _id: isUserExists._id },
        update: {
          $set: {
            access_token,
            active_session_refresh_token,
          },
        },
      });

      if (!updateData) {
        return HandleError(res, "Failed to generate token.");
      }
      const useInfo = {
        id: updateData._id,
        name: updateData.name,
        email: updateData.email,
        role: updateData.role,
        access_token: updateData.access_token,
        active_session_refresh_token: updateData.active_session_refresh_token,
      };
      return HandleSuccess(res, useInfo);
    } catch (error) {
      return HandleServerError(res, req, error);
    }
  },
};
