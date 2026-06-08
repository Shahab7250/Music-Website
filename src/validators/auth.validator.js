const { body, validationResult } = require("express-validator");

const registerValidation = [
    body("username").trim().notEmpty().withMessage("Username is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 4 }).withMessage("Password must be at least 4 characters"),
];

const loginValidation = [
    body("password").notEmpty().withMessage("Password is required"),
];

function validate(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
}

module.exports = { registerValidation, loginValidation, validate };
