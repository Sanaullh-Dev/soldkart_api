var router = require("express").Router();
const { category, subCategory, getCategory, getSubCategory } = require("../../middleware/validation/std_data_validation");
const stdDataController = require("./controller");


router.post("/addCategory",category, stdDataController.addCategory);
router.post("/getCategory", stdDataController.getCategory);

router.post("/addSubCategory", subCategory, stdDataController.addSubCategory);
router.post("/getSubCategory", stdDataController.getSubCategory);

// router.post("/addCity", stdDataController.addCity);
// router.post("/getCity", stdDataController.getCity);



module.exports = router;