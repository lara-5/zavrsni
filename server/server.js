const express = require("express");
const timoviRoutes = require("./rute/timovi");
const igraciRoutes = require("./rute/igraci");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT;

app.use(cors());

app.use("/timovi", timoviRoutes);
app.use("/igraci", igraciRoutes);

app.listen(PORT, () => {
  console.log(`Server radi na http://localhost:${PORT}`);
});

