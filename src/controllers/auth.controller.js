const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const asyncHandler = require("../utils/asyncHandler");

function generateAccessToken(user) {
    return jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );
}

function generateRefreshToken(user) {
    return jwt.sign(
        { id: user._id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" }
    );
}

const registerUser = asyncHandler(async (req, res) => {
    const { username, email, password, role = "user" } = req.body;

    const isUserAlreadyExists = await userModel.findOne({
        $or: [{ username }, { email }]
    });

    if (isUserAlreadyExists) {
        return res.status(409).json({ message: "User already exists" });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await userModel.create({ username, email, password: hash, role });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie("token", accessToken, { httpOnly: true });
    res.cookie("refreshToken", refreshToken, { httpOnly: true });

    res.status(201).json({
        message: "User registered successfully",
        user: { id: user._id, username: user.username, email: user.email, role: user.role }
    });
});

const loginUser = asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    const user = await userModel.findOne({ $or: [{ username }, { email }] });

    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie("token", accessToken, { httpOnly: true });
    res.cookie("refreshToken", refreshToken, { httpOnly: true });

    res.status(200).json({
        message: "User logged in successfully",
        user: { id: user._id, username: user.username, email: user.email, role: user.role }
    });
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    let decoded;
    try {
        decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch {
        return res.status(401).json({ message: "Invalid or expired refresh token" });
    }

    const user = await userModel.findById(decoded.id);

    if (!user || user.refreshToken !== refreshToken) {
        return res.status(401).json({ message: "Invalid refresh token" });
    }

    const newAccessToken = generateAccessToken(user);
    res.cookie("token", newAccessToken, { httpOnly: true });

    res.status(200).json({ message: "Token refreshed successfully" });
});

const logoutUser = asyncHandler(async (req, res) => {
    const user = await userModel.findById(req.user.id);
    if (user) {
        user.refreshToken = null;
        await user.save();
    }
    res.clearCookie("token");
    res.clearCookie("refreshToken");
    res.status(200).json({ message: "User logged out successfully" });
});

const getProfile = asyncHandler(async (req, res) => {
    const user = await userModel
        .findById(req.user.id)
        .select("-password -refreshToken")
        .populate("followers", "username")
        .populate("following", "username");

    res.status(200).json({ user });
});

const followArtist = asyncHandler(async (req, res) => {
    const artistId = req.params.artistId;

    if (artistId === req.user.id) {
        return res.status(400).json({ message: "You cannot follow yourself" });
    }

    const artist = await userModel.findById(artistId);
    if (!artist || artist.role !== "artist") {
        return res.status(404).json({ message: "Artist not found" });
    }

    const alreadyFollowing = artist.followers.includes(req.user.id);

    if (alreadyFollowing) {
        await userModel.findByIdAndUpdate(artistId, { $pull: { followers: req.user.id } });
        await userModel.findByIdAndUpdate(req.user.id, { $pull: { following: artistId } });
        return res.status(200).json({ message: "Unfollowed artist" });
    }

    await userModel.findByIdAndUpdate(artistId, { $push: { followers: req.user.id } });
    await userModel.findByIdAndUpdate(req.user.id, { $push: { following: artistId } });

    res.status(200).json({ message: "Followed artist" });
});

module.exports = { registerUser, loginUser, logoutUser, refreshAccessToken, getProfile, followArtist };
