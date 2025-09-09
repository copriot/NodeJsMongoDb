const express = require("express");
const tourRouter = require("./routes/tourRoutes.js");
const userRouter = require("./routes/userRoutes.js");
const morgan = require("morgan");
const app = express();

app.use(morgan("dev"));

app.use(express.json());

//turlar ile alakalı yolları projeye tanıt
app.use(tourRouter);

//users ile alakalı yolları projeye tanıt
app.use("/api/users", userRouter);
module.exports = app;
