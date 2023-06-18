require("dotenv").config();
const express = require("express");
const morgan = require("morgan");
var path = require("path");
var cors = require("cors");
const mongoose = require("mongoose");
var indexRouter = require("./src/routes/index.js");
var apiRouter = require("./src/routes/main_route.js");
var apiResponse = require("./src/helpers/apiResponse.js");
var validator = require("express-validator");

var mongodb_url = process.env.MONGO_URL;

mongoose
  .connect(mongodb_url, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    //don't show the log when it is test
    if (process.env.NODE_ENV !== "test") {
      console.log("Connected to %s", mongodb_url);
      console.log("App is running ... \n");
      console.log("Press CTRL + C to stop the process. \n");
    }
  })
  .catch((err) => {
    console.error("App starting error:", err.message);
    process.exit(1);
  });

var db = mongoose.connection;

const app = express();
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

app.use(express.json());
app.use(express.urlencoded({ extended: false }));


app.use("/assets", express.static(path.join(__dirname, 'src/assets')));

//To allow cross-origin requests
app.use(cors());

// Route
app.use("/", indexRouter);
app.use("/api", apiRouter);

app.use((req, res, error, next) => {
	//Enabling CORS
	res.header("Access-Control-Allow-Origin", "*");
	res.header(
	  "Access-Control-Allow-Headers",
	  "Origin, X-Requested-With, Content-Type, Accept, x-client-key, x-client-token, x-client-secret, Authorization"
	);
	if (req.method === "OPTIONS") {
	  res.header("Access-Control-Allow-Methods", "GET,HEAD,OPTIONS,POST,PUT");
	  return res.status(200).json({});
	}
	next();
  });

// throw 404 if URL not found
app.all("*", function (req, res) {
  return apiResponse.notFoundResponse(res, "Page not found");
});

app.use((err, req, res) => {
  if (err.name == "UnauthorizedError") {
    return apiResponse.unauthorizedResponse(res, err.message);
  }
});

module.exports = app;
