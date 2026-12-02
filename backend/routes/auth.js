const express = require("express");
const bcrypt = require("bcryptjs");

const { UserModel } = require("../model/UserModel");
const { auth } = require("../middleware/auth");
const { signToken } = require("../utils/token");

const router = express.Router();

const DEFAULT_WATCHLIST = [
  "INFY",
  "TCS",
  "RELIANCE",
  "HDFCBANK",
  "ITC",
  "WIPRO",
];

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  funds: user.funds,
  watchlist: user.watchlist,
  createdAt: user.createdAt,
});

// POST /auth/signup
router.post("/signup", async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const password = String(req.body.password || "");

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "Name, email and password are required." });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }

  if (password.length < 6) {
    return res
      .status(400)
      .json({ message: "Password must be at least 6 characters long." });
  }

  const existingUser = await UserModel.findOne({ email });

  if (existingUser) {
    return res.status(409).json({ message: "An account with this email already exists." });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await UserModel.create({
    name,
    email,
    password: hashedPassword,
    funds: { available: 100000, used: 0 },
    watchlist: DEFAULT_WATCHLIST,
  });

  const token = signToken(user);

  return res.status(201).json({ token, user: publicUser(user) });
});

// POST /auth/login
router.post("/login", async (req, res) => {
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const password = String(req.body.password || "");

  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Email and password are required." });
  }

  const user = await UserModel.findOne({ email });

  if (!user) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const token = signToken(user);

  return res.json({ token, user: publicUser(user) });
});

// GET /auth/me
router.get("/me", auth, async (req, res) => {
  const user = await UserModel.findById(req.userId);

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  return res.json({ user: publicUser(user) });
});

module.exports = router;
