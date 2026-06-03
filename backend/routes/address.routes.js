const express = require("express");
const router = express.Router();
const { userAddressController: ctrl } = require("../controllers");
const { protect } = require("../middleware/auth");

router.get("/", protect, ctrl.getMyAddresses);
router.post("/", protect, ctrl.createAddress);
router.put("/:id", protect, ctrl.updateAddress);
router.delete("/:id", protect, ctrl.deleteAddress);

module.exports = router;