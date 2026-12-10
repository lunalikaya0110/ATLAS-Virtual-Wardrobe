
import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool, testDatabase } from "./db.js";
import authRoutes from "./routes/auth.js";
import wardrobeRoutes from "./routes/wardrobe.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use("/api/auth", authRoutes);
app.use("/api/wardrobe", wardrobeRoutes);
console.log(
  "ЗАРЕГИСТРИРОВАННЫЕ МАРШРУТЫ:",
  wardrobeRoutes.stack.map((layer) => ({
    path: layer.route?.path,
    methods: layer.route?.methods,
  }))
);
console.log("ATLAS: wardrobe routes mounted");

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "ATLAS server is running",
  });
});

app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS current_time");
    res.json({
      success: true,
      database: "connected",
      time: result.rows[0].current_time,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

const PORT = process.env.PORT || 5000;

try {
  await testDatabase();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ATLAS server running on port ${PORT}`);
  });
} catch (error) {
  console.error("Не удалось подключить базу данных:", error);
  process.exit(1);
}
