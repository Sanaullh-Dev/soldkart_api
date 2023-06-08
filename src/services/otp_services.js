const otpGenerator = require("otp-generator");
const crypto = require("crypto");
const otp_key = process.env.OTP_KEY;
// for SMS
async function createOtp(params, next) {
  const otp = otpGenerator.generate(4, {
    upperCaseAlphabets: false,
    specialChars: false,
    lowerCaseAlphabets: false,
  });

  const expires = Date.now() + 5 * 60 * 1000;
  const data = `${params.phone}.${otp}.${expires}`;
  const hash = crypto
    .createHash("sha256", otp_key)
    .update(data)
    .digest("hex");
  const fulHash = `${hash}.${expires}`;

  console.log(`Your OTP is ${otp} and phone ${params.phone}`);
  next(null, null, fulHash);

  // sendOTP(params, otp, (err, res) => {
  //   if (err) {
  //     return next(error, null, null);
  //   } else {
  //     console.log("Success OTP");
  //     return next(null, res, fulHash);
  //   }
  // });
}

function sendOTP(params, OTP, callback) {
  var req = unirest("POST", "https://www.fast2sms.com/dev/bulkV2");
  req.headers({
    authorization: "YOUR_API_KEY",
  });

  req.form({
    message: `<#> Dear Customer, Use Code ${OTP} to login to your Soldkart account. Never share OTP to any one. ${params.app_signature}`,
    language: "english",
    route: "q",
    numbers: `${params.phone}`,
  });

  req.end(function (res) {
    if (res.error) {
      return callback(err, null);
    } else {
      console.log(res.body);
      return callback(null, "Success");
    }
  });
}

async function verifyOtp(params, callback) {
  // console.log(params);
  let [hashValue, expires] = params.hash.split(".");

  let now = Date.now();
  if (now > parseInt(expires)) return callback("OTP Expired");

  let data = `${params.phone}.${params.otp}.${expires}`;
  let newCalculateHash = crypto
    .createHash("sha256", otp_key)
    .update(data)
    .digest("hex");

  if (newCalculateHash == hashValue) {
    return callback(null, "Success");
  }

  return callback("Invalid OTP");
}

module.exports = { createOtp, sendOTP, verifyOtp };