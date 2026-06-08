const express = require("express");
const musicController = require("../controllers/music.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { uploadMusicValidation, createAlbumValidation, validate } = require("../validators/music.validator");
const multer = require("multer");

const upload = multer({ storage: multer.memoryStorage() });
const router = express.Router();

router.post(
    "/upload",
    authMiddleware.authArtist,
    upload.fields([{ name: "music", maxCount: 1 }, { name: "cover", maxCount: 1 }]),
    uploadMusicValidation,
    validate,
    musicController.createMusic
);
router.post("/album", authMiddleware.authArtist, createAlbumValidation, validate, musicController.createAlbum);

router.get("/", authMiddleware.authUser, musicController.getAllMusics);
router.get("/albums", authMiddleware.authUser, musicController.getAllAlbums);
router.get("/albums/:albumId", authMiddleware.authUser, musicController.getAlbumById);
router.get("/my-uploads", authMiddleware.authArtist, musicController.getMyUploads);

router.post("/:musicId/like", authMiddleware.authUser, musicController.likeMusic);
router.post("/:musicId/play", authMiddleware.authUser, musicController.playMusic);

module.exports = router;
