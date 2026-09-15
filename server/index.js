const express = require("express");
const app = express();
const PORT = 4000;

app.get("/api/ping", ( req , res ) => {
    res.json("ok gumagana yung server");
});

app.listen(PORT, () => {
  console.log("gumagana ang server tanga!!!");
});