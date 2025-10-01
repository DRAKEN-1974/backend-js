const express = require("express");
const { createClient } = require("@supabase/supabase-js");
const { authenticateToken } = require("./auth"); // import JWT middleware

require("dotenv").config();
const router = express.Router();

const supabase = createClient(process.env.SUPABASE_URL, process.env.ANON_KEY);

// GET all books
router.get("/", async (req, res) => {
    const { data, error } = await supabase.from("books").select("*");
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// GET book by ID
router.get("/:id", async (req, res) => {
    const { id } = req.params;
    const { data, error } = await supabase.from("books").select("*").eq("id", id).single();
    if (error) return res.status(404).json({ error: "Book not found" });
    res.json(data);
});

// CREATE book (protected)
router.post("/", authenticateToken, async (req, res) => {
    const { title, author } = req.body;
    const { data, error } = await supabase.from("books").insert([{ title, author }]).select("*");
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json(data[0]);
});

// DELETE book (protected)
router.delete("/:id", authenticateToken, async (req, res) => {
    const { id } = req.params;
    const { error } = await supabase.from("books").delete().eq("id", id);
    if (error) return res.status(500).json({ error: "Can't find the book" });
    res.json({ message: "Book deleted successfully" });
});

// UPDATE book (protected)
router.put("/:id", authenticateToken, async (req, res) => {
    const { id } = req.params;
    const { title, author } = req.body;
    const { data, error } = await supabase
        .from("books")
        .update({ title, author })
        .eq("id", id)
        .select("*");

    if (error) return res.status(500).json({ error: error.message });
    res.json(data[0]);
});

module.exports = router;
