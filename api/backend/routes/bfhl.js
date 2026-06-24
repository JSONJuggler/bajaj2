const express = require("express");
const router = express.Router();

const processHierarchy = require("../utils/hierarchyProcessor");

router.post("/", (req, res) => {

  const { data } = req.body;

  const result = processHierarchy(data);

  res.status(200).json({
    user_id: "Tarun_20-05-2005",
    email_id: "tarun1536.be23@chitkarauniversity.edu.in",
    college_roll_number: "2311981536",

    ...result
  });

});

module.exports = router;