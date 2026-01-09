const mysql = require("mysql2/promise");

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "Root@321",
  database: "job_runner",
});

module.exports = db;
