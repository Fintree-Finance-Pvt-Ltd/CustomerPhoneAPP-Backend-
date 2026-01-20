import db from "../config/db.js";

export const getAllLoans = (req, res) => {
  const sql = "SELECT * FROM loans";

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(result);
  });
};
