var router = require("express").Router();
const adsPostController = require("./controller");


router.post("/insertPost", adsPostController.insertPost);

router.post("/", adsPostController.recentAds);





module.exports = router;