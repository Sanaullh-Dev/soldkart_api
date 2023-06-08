const jwt = require("jsonwebtoken");
const apiResponse = require("../../helpers/apiResponse");

exports.createToken = (data) => {
  var token = jwt.sign(data, process.env.JWT_KEY);
  return token;
};

exports.verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const theToken = req.headers.authorization.split("")[1];
    jwt.verify(theToken, process.env.JWT_KEY, (err, user) => {
      if (err) {
        return apiResponse.unauthorizedResponse(res, "Invalid Token provide");
      }
      req.userAuthId = user;
      next();
    });
  }
  apiResponse.validationErrorResponse(res, {
    message: "Auth header not provided",
  });
};
