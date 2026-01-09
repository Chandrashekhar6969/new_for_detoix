const express = require("express");
const db = require("../db");
const axios = require("axios");

const router = express.Router();

router.post("/", async (req, res) => {
  const { taskName, payload, priority } = req.body;

  const [result] = await db.query(
    "INSERT INTO jobs (taskName, payload, priority) VALUES (?, ?, ?)",
    [taskName, JSON.stringify(payload), priority]
  );

  res.json({ message: "Job created", jobId: result.insertId });
});

router.get("/", async (req, res) => {
  const [jobs] = await db.query("SELECT * FROM jobs ORDER BY createdAt DESC");
  res.json(jobs);
});

router.get("/:id", async (req, res) => {
  const [jobs] = await db.query("SELECT * FROM jobs WHERE id = ?", [
    req.params.id,
  ]);
  res.json(jobs[0]);
});

router.post("/run-job/:id", async (req, res) => {
  const jobId = req.params.id;

  // 1. Set status to running
  await db.query("UPDATE jobs SET status='running' WHERE id=?", [jobId]);

  // 2. Simulate background processing
  setTimeout(async () => {
    // 3. Set status to completed
    await db.query("UPDATE jobs SET status='completed' WHERE id=?", [jobId]);

    // 4. Get job details
    const [jobs] = await db.query("SELECT * FROM jobs WHERE id=?", [jobId]);
    const job = jobs[0];

    // 5. Trigger webhook
    try {
      const response = await axios.post(
        "https://webhook.site/bf837da7-220d-4bc7-bbc4-9199fbda1f38",
        {
          jobId: job.id,
          taskName: job.taskName,
          priority: job.priority,
          payload: job.payload,
          completedAt: new Date(),
        }
      );

      console.log("Webhook sent:", response.status);
    } catch (err) {
      console.error("Webhook failed:", err.message);
    }
  }, 3000);

  res.json({ message: "Job started" });
});

module.exports = router;


