const express = require("express");
const jamendoController = require("../controllers/jamendo.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/tracks", authMiddleware.authUser, jamendoController.getTracks);
router.get("/tracks/:trackId", authMiddleware.authUser, jamendoController.getTrack);
router.get("/genres", authMiddleware.authUser, jamendoController.listGenres);

module.exports = router;
