const express = require("express");
const cors = require("cors");

const jobRoutes = require("./routes/jobs");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/jobs", jobRoutes);

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
});
