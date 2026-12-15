const express = require("express");
const cors = require("cors");
const app = express();
const PORT = 4000;

app.use(cors());

app.use(express.json());

let message = "";

app.get("/api/ping", ( req , res ) => {
    res.json("ok gumagana yung server");
});


// will be used for welcomestatement
app.post("/api/message", ( req , res ) => {
  message = req.body.text;
  res.json({ok: true});
});

app.get("/api/message", ( req , res ) => {
  res.json({ text: message});
});

app.listen(PORT, () => {
  console.log("Server working!!!");
});