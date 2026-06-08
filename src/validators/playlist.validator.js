const { body, validationResult } = require("express-validator");

const createPlaylistValidation = [
    body("name").trim().notEmpty().withMessage("Playlist name is required"),
    body("isPublic").optional().isBoolean().withMessage("isPublic must be a boolean"),
];

function validate(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
}

module.exports = { createPlaylistValidation, validate };
