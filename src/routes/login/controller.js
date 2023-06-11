const { validationResult } = require("express-validator");
const UserModel = require("../../models/userModel");
const bcrypt = require("bcrypt");
const apiResponse = require("../../helpers/apiResponse");
const { createOtp, verifyOtp } = require("../../services/otp_services");
const userModel = require("../../models/userModel");
const {
  createToken,
  verifyToken,
} = require("../../middleware/userAuth/middleware");

// for User Register
exports.userSignUp = (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }

  const { loginWith, phone, email, password, name } = req.body;
  const loginId = loginWith === "phone" ? phone : email;

  bcrypt.hash(password, 10, function (err, hash) {
    var user = new UserModel({
      userId: loginId,
      name: name,
      phone: phone ?? null,
      email: email ?? null,
      password: hash,
      loginWith: loginWith,
    });

    user
      .save()
      .then((result) => {
        var token = createToken({
          userId: result.userId,
          loginWith: result.loginWith,
        });
        return apiResponse.successResponseWithData(
          res,
          "New user register successfully",
          { user: result, token: token }
        );
      })
      .catch((error) => {
        apiResponse.ErrorResponse(res, "Something Wrong in Sign Up");
      });
  });
};

exports.sendOTP = (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }

  const { loginWith, phone, email, password, name } = req.body;

  if (loginWith === "phone") {
    createOtp(req.body, (error, result, hashCode) => {
      if (error) {
        return next(error);
      } else {
        // for testing purpose without otp send
        return apiResponse.successResponseWithData(res, "Success Sent OTP", {
          hash: hashCode,
        });
      }
    });
  } else {
    // TODO : here code for send OTP on email address
  }
};

exports.verifyOTP = (req, res, next) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }
  verifyOtp(req.body, (error, result) => {
    if (error) {
      return apiResponse.unauthorizedResponse(res, error);
    } else {
      return apiResponse.successResponse(res, "OTP verify");
    }
  });
};

exports.isRegistered = (req, res) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }
  const { loginWith, email, phone } = req.body;
  var ck = [];
  if (loginWith == "phone") {
    ck = [{ phone: phone }];
  } else if (loginWith == "email") {
    ck = [{ email: email }];
  }

  userModel.find({ $or: ck }).then((data) => {
    if (data.length > 0) {
      apiResponse.successResponseWithData(res, "User is already signup", {
        userId: data[0].userId,
      });
    } else {
      apiResponse.successResponseWithData(res, "User not found", {
        userId: "new",
      });
    }
  });
};

exports.loginWithPassword = (req, res) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }

  const { userId, password } = req.body;

  userModel.findOne({ userId: userId }).then((data) => {
    if (data) {
      if (data.loginWith == "google" || data.loginWith == "facebook") {
        return apiResponse.successResponseWithData(res, "Login Successfully", {
          user: data,
        });
      } else {
        bcrypt.compare(password, data.password, (err, result) => {
          console.log(result);
          if (err) {
            return apiResponse.unauthorizedResponse(res, "Hash compare error");
          } else if (result == true) {
            var token = createToken({
              userId: userId,
              loginWith: data.loginWith,
            });
            return apiResponse.successResponseWithData(
              res,
              "Login Successfully",
              { token: token, user: data }
            );
          } else {
            return apiResponse.unauthorizedResponse(res, "Invalid password");
          }
        });
      }
    } else {
      apiResponse.notFoundResponse(res, "User not found");
    }
  });
};

exports.checkValidUser = (req, res) => {
  const error = validationResult(req);

  if (!error.isEmpty()) {
    return apiResponse.validationErrorResponse(res, error.array());
  }

  const { userId, loginWith, password } = req.body;

  if (loginWith == "phone") {
    userModel
      .find({
        loginWith: loginWith,
        phone: userId,
        userId: userId,
        password: password,
      })
      .then((data) => {
        if (data.length > 0) {
          apiResponse.successResponseWithData(res, "Valid User", data);
        } else {
          apiResponse.unauthorizedResponse(res, "Invalid user Credentials");
        }
      });
  }
};
