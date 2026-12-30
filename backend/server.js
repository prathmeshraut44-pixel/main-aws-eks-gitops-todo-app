const express = require("express");
const cors = require("cors");
require("dotenv").config();

const tasksRouter = require("./tasks");

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
    res.json({
        message: "ToDo Backend is running!"
    });
});

// ToDo API routes
app.use("/api/tasks", tasksRouter);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
});
