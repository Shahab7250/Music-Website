const { body, validationResult } = require("express-validator");

const uploadMusicValidation = [
    body("title").trim().notEmpty().withMessage("Title is required"),
];

const createAlbumValidation = [
    body("title").trim().notEmpty().withMessage("Album title is required"),
    body("musics").isArray({ min: 1 }).withMessage("At least one music ID is required"),
];

function validate(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
}

module.exports = { uploadMusicValidation, createAlbumValidation, validate };
