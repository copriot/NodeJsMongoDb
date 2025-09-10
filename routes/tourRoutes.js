const express = require("express");
const {
  getAllTours,
  createTour,
  getTour,
  updateTour,
  deleteTour,
  aliasTopTours,
  getTourStats,
  getMonthlyPlan,
} = require("../controllers/tourController.js");
const formatQuery = require("../middleware/formatQuery.js");
const { protect } = require("../controllers/authController.js");
const router = express.Router();

//---- yollar

router.route("/api/top-tours").get(protect, aliasTopTours, getAllTours);
//turların istatistiklerinin alınması için yol
//gerçek senaryo :admin paneli için zorluğa göre turların istatistiklerini hesap
router.route("/api/tour-stats").get(getTourStats);

//admin paneli için parametre olarak gelen yılın her ayında kaç tur başlayacak
router.route("/api/tour/monthly-plan/:year").get(getMonthlyPlan);
router.route("/api/tours").get(formatQuery, getAllTours).post(createTour);

router.route("/api/tours/:id").get(getTour).patch(updateTour).delete(deleteTour);

module.exports = router;
