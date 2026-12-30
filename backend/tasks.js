const express = require("express");
const { randomUUID } = require("crypto");

const {
    ScanCommand,
    PutCommand,
    UpdateCommand,
    DeleteCommand
} = require("@aws-sdk/lib-dynamodb");

const dynamodb = require("./db");

const router = express.Router();
const TABLE_NAME = process.env.DYNAMODB_TABLE;

// GET - Fetch all tasks
router.get("/", async (req, res) => {
    try {
        const result = await dynamodb.send(
            new ScanCommand({ TableName: TABLE_NAME })
        );

        res.json(result.Items || []);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch tasks" });
    }
});

// POST - Add a new task
router.post("/", async (req, res) => {
    try {
        const { title } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: "Task title is required" });
        }

        const task = {
            id: randomUUID(),
            title: title.trim(),
            completed: false,
            createdAt: new Date().toISOString()
        };

        await dynamodb.send(
            new PutCommand({
                TableName: TABLE_NAME,
                Item: task
            })
        );

        res.status(201).json(task);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to create task" });
    }
});

// PUT - Update a task
router.put("/:id", async (req, res) => {
    try {
        const { title, completed } = req.body;

        if (title !== undefined && (typeof title !== "string" || !title.trim())) {
            return res.status(400).json({ message: "Valid task title is required" });
        }

        if (completed !== undefined && typeof completed !== "boolean") {
            return res.status(400).json({ message: "Completed must be true or false" });
        }

        if (title === undefined && completed === undefined) {
            return res.status(400).json({ message: "No update provided" });
        }

        const updates = [];
        const values = {};
        const names = {};

        if (title !== undefined) {
            updates.push("#title = :title");
            names["#title"] = "title";
            values[":title"] = title.trim();
        }

        if (completed !== undefined) {
            updates.push("#completed = :completed");
            names["#completed"] = "completed";
            values[":completed"] = completed;
        }

        const result = await dynamodb.send(
            new UpdateCommand({
                TableName: TABLE_NAME,
                Key: { id: req.params.id },
                UpdateExpression: "SET " + updates.join(", "),
                ExpressionAttributeNames: names,
                ExpressionAttributeValues: values,
                ConditionExpression: "attribute_exists(id)",
                ReturnValues: "ALL_NEW"
            })
        );

        res.json(result.Attributes);
    } catch (error) {
        console.error(error);
        if (error.name === "ConditionalCheckFailedException") {
            return res.status(404).json({ message: "Task not found" });
        }
        res.status(500).json({ message: "Failed to update task" });
    }
});

// DELETE - Delete a task
router.delete("/:id", async (req, res) => {
    try {
        await dynamodb.send(
            new DeleteCommand({
                TableName: TABLE_NAME,
                Key: { id: req.params.id },
                ConditionExpression: "attribute_exists(id)"
            })
        );

        res.json({ message: "Task deleted successfully" });
    } catch (error) {
        console.error(error);
        if (error.name === "ConditionalCheckFailedException") {
            return res.status(404).json({ message: "Task not found" });
        }
        res.status(500).json({ message: "Failed to delete task" });
    }
});

module.exports = router;
