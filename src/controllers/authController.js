const User = require("../models/User");
const jwtGenerator = require("../utils/jwtGenerator");
const { USER_ROLES } = require("../constants/roles");

exports.register = async (req, res) => {
  const { firstName, lastName, username, email, password } = req.body;

  try {
    let user = await User.findOne({ where: { email } });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    user = await User.findOne({ where: { username } });
    if (user) {
      return res.status(400).json({ message: "Username already taken" });
    }

    const newUser = await User.create({
      firstName,
      lastName,
      username,
      email,
      password,
      role: USER_ROLES.BASIC,
    });

    const token = jwtGenerator(newUser);

    const userResponse = newUser.get({ plain: true });
    delete userResponse.password;

    res.status(201).json({
      token,
      user: userResponse,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwtGenerator(user);

    const userResponse = user.get({ plain: true });
    delete userResponse.password;

    res.json({
      token,
      user: userResponse,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
