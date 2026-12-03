
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const createAdmin = async () => {
    try {
        // Connect MongoDB
        await connectDB();

        const {
            ADMIN_NAME,
            ADMIN_EMAIL,
            ADMIN_PASSWORD
        } = process.env;

        // Validate environment variables
        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Admin credentials are missing in .env");
        }

        // Check existing account
        const existingUser = await User.findOne({
            email: ADMIN_EMAIL.toLowerCase()
        });

        if (existingUser) {
            if (existingUser.role === "admin") {
                console.log("Admin already exists!");
                return;
            }

            throw new Error("This email already belongs to a normal user.");
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(
            ADMIN_PASSWORD,
            12
        );

        // Create Admin
        const admin = await User.create({
            name: ADMIN_NAME,
            email: ADMIN_EMAIL.toLowerCase(),
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin created successfully!");
        console.log("Admin Email:", admin.email);

    } catch (error) {
        console.error("Admin creation failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.connection.close();
    }
};

createAdmin();
