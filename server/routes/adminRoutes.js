const express = require("express");
const router = express.Router();
const {
  getDashboardStats,
  getPendingVerifications,
} = require("../controllers/adminController");

router.get("/dashboard", getDashboardStats);
router.get("/verifications", getPendingVerifications);

module.exports = router;