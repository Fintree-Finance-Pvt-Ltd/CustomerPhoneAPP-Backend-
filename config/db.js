import mysql from "mysql2";
import dotenv from "dotenv";
dotenv.config();

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});



// import mysql from "mysql2";

// const db = mysql.createConnection({
//   host: "217.21.80.3",
//   user: "u341672715_LMS_PROD_F",
//   password: "F!!ntree@2025",
//   database: "u341672715_FLMS_PROD",
//   port: 5000
// });




db.connect((err) => {
  if (err) {
    console.error("MySQL connection failed:", err);
  } else {
    console.log("MySQL connected successfully");
  }
});

export default db;
