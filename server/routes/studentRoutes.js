const express = require("express");
const router = express.Router();
const {
  getStudentProfile,
  updateStudentProfile,
} = require("../controllers/studentController");

router.get("/:id", getStudentProfile);
router.put("/:id", updateStudentProfile);

module.exports = router;