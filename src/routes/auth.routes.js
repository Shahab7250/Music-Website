const express = require("express");
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { registerValidation, loginValidation, validate } = require("../validators/auth.validator");

const router = express.Router();

router.post("/register", registerValidation, validate, authController.registerUser);
router.post("/login", loginValidation, validate, authController.loginUser);
router.post("/logout", authMiddleware.authUser, authController.logoutUser);
router.post("/refresh-token", authController.refreshAccessToken);
router.get("/profile", authMiddleware.authUser, authController.getProfile);
router.post("/follow/:artistId", authMiddleware.authUser, authController.followArtist);

module.exports = router;
