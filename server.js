const express = require("express");
require("dotenv").config();

const app = express();
app.use(express.json());

// Import routes
const authRoutes = require("./auth"); // auth.js routes
const bookRoutes = require("./books"); // books.js routes

// Use routes
app.use("/auth", authRoutes);
app.use("/books", bookRoutes);

// Root route
app.get("/", (req, res) => {
    res.send("Backend server running...");
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
