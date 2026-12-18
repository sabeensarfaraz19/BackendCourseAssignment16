
require("dotenv").config();

const connectDB = require("../config/db");
const studentModel = require("../models/studentModel");

async function makeAdmin() {
    try {
        await connectDB();

        const email = "sabeen4@gmail.com";

        const student = await studentModel.findOneAndUpdate(
            { email },
            { role: "admin" },
            { new: true }
        );

        if (!student) {
            console.log("Student not found. Register first.");
            return;
        }

        console.log("Admin created successfully:", student.email);

    } catch (error) {
        console.error("Admin creation failed:", error);
    } finally {
        process.exit();
    }
}

makeAdmin();
