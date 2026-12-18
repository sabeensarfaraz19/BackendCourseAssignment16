const mongoose = require("mongoose");

async function connectDB() {

  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("Database Successfully Connected");
  }
   catch (err) {
    console.log("Cannot connect the database", err);
  }

}

module.exports = connectDB;
