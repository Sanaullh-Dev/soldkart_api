var express = require("express");

var app = express();

app.use("/login", require("./login/router"));
app.use("/std_data", require("./std_data/router"));
app.use("/ads_post", require("./ads_post/router"));

module.exports = app;