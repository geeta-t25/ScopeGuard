const express = require("express");
const cors = require("cors");
const dns = require("dns");

require("dotenv").config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = require("./config/db");
const projectRoutes = require("./routes/projectRoutes");
const changeRequestRoutes = require("./routes/changeRequestRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ScopeGuard backend is running successfully!",
  });
});

app.use("/api/projects", projectRoutes);
app.use("/api/change-requests", changeRequestRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`ScopeGuard server running on port ${PORT}`);
  });
};

startServer();
