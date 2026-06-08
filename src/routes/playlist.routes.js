const express = require("express");
const playlistController = require("../controllers/playlist.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { createPlaylistValidation, validate } = require("../validators/playlist.validator");

const router = express.Router();

router.post("/", authMiddleware.authUser, createPlaylistValidation, validate, playlistController.createPlaylist);
router.get("/", authMiddleware.authUser, playlistController.getMyPlaylists);
router.get("/:playlistId", authMiddleware.authUser, playlistController.getPlaylistById);
router.delete("/:playlistId", authMiddleware.authUser, playlistController.deletePlaylist);
router.post("/:playlistId/add/:musicId", authMiddleware.authUser, playlistController.addToPlaylist);
router.delete("/:playlistId/remove/:musicId", authMiddleware.authUser, playlistController.removeFromPlaylist);

module.exports = router;
