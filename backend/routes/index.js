const { Router } = require("express");
const router = Router();

router.use("/captcha", require("./captcha.routes"));
router.use("/auth", require("./auth.routes"));
router.use("/events", require("./events.routes"));
router.use("/gallery", require("./gallery.routes"));
router.use("/donations", require("./donations.routes"));
router.use("/payment", require("./donationPayment.routes"));
router.use("/admin", require("./admin.routes"));
router.use("/users", require("./users.routes"));
router.use("/home", require("./home.routes"));
router.use("/team", require("./team.routes"));
router.use("/videos", require("./videos.routes"));
router.use("/gita-classes", require("./gitaClasses.routes"));
router.use("/books", require("./books.routes"));
router.use("/news", require("./news.routes"));
router.use("/membership", require("./membership.routes"));
router.use("/site-settings", require("./siteSettings.routes"));
router.use("/executive-members", require("./executiveMembers.routes"));
router.use("/akshay-nidhi", require("./akshayNidhi.routes"));
router.use("/work-plans", require("./workPlans.routes"));
router.use("/geo", require("./geo.routes"));
router.use("/addresses", require("./address.routes"));
router.use("/google-form-exams", require("./googleFormExam.routes"));

module.exports = router;
