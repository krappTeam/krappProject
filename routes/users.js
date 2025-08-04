const express = require("express");
const router = express.Router();
const User = require("../models/User"); // Import your User Mongoose model
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { route } = require("./subscriptions");
const secretKey = process.env.SECRET_KEY;

// Routes

//get all users
router.get("/getAllUsers", async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});
router.post("/createUser", async (req, res) => {
  try {
    const {
      cooperativeSociety,
      flatNumber,
      name,
      phoneNumber,
      password,
      userRole,
      userSecretCode, // Fixed typo: was userSceretCode
      userCpnActiveStatus,
    } = req.body;

    // Check if the user already exists (check multiple unique fields)
    const existingUser = await User.findOne({
      $or: [
        { cooperativeSociety: cooperativeSociety },
        { flatNumber: flatNumber },
        { name: name },
        { phoneNumber: phoneNumber },
      ],
    });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Create a new user
    const newUser = new User({
      cooperativeSociety: cooperativeSociety,
      flatNumber: flatNumber,
      name: name, // Fixed: was this.name
      phoneNumber: phoneNumber,
      password: password, // Use hashedPassword when bcrypt is working
      userRole: userRole,
      userSecretCode: userSecretCode, // Fixed typo
      userCpnActiveStatus: userCpnActiveStatus,
    });

    // Save the user to the database
    await newUser.save();

    res.status(201).json({
      message: "User created successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        cooperativeSociety: newUser.cooperativeSociety,
      },
    });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
});



module.exports = router;
