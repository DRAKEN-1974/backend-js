const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { createClient } = require("@supabase/supabase-js");

require("dotenv").config();
const router = express.Router();

// Supabase setup
const supabase = createClient(process.env.SUPABASE_URL, process.env.ANON_KEY);

// REGISTER
router.post("/register", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: "Missing fields" });

    const { data: existingUser } = await supabase
        .from("users")
        .select("*")
        .eq("username", username)
        .single();

    if (existingUser) return res.status(400).json({ error: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const { data, error } = await supabase
        .from("users")
        .insert([{ username, password: hashedPassword }])
        .select("*");

    if (error) return res.status(500).json({ error: error.message });

    res.json({ message: "User registered successfully", user: data[0] });
});

// LOGIN
router.post("/login", async (req, res) => {
    const { username, password } = req.body;
    const { data: user } = await supabase
        .from("users")
        .select("*")
        .eq("username", username)
        .single();

    if (!user) return res.status(400).json({ error: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid password" });

    const token = jwt.sign({ username }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.json({ token });
});

// JWT Middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
}

// Example protected route
router.get("/profile", authenticateToken, async (req, res) => {
    const { data: user } = await supabase
        .from("users")
        .select("*")
        .eq("username", req.user.username)
        .single();

    if (!user) return res.status(404).json({ error: "User not found" });

    res.json({ message: `Welcome, ${user.username}` });
});

module.exports = router;
module.exports.authenticateToken = authenticateToken; // export middleware for other routes
