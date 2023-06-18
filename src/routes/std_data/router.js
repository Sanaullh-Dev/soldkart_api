var router = require("express").Router();
const { category, subCategory, getCategory, getSubCategory, getDistrictsValid, getBrandValid } = require("../../middleware/validation/std_data_validation");
const stdDataController = require("./controller");

router.post("/addCategory",category, stdDataController.addCategory);
router.post("/getCategory", stdDataController.getCategory);

router.post("/addSubCategory", subCategory, stdDataController.addSubCategory);
router.post("/getSubCategory", stdDataController.getSubCategory);

router.post("/getState", stdDataController.getState);
router.post("/getDistricts", getDistrictsValid, stdDataController.getDistricts);
router.post("/getCities",  getDistrictsValid, stdDataController.getCity);

router.post("/getBrandName", getBrandValid, stdDataController.getBrandName);

module.exports = router;