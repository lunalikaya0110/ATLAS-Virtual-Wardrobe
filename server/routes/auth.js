
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET не найден в файле .env");
}

// Создание токена авторизации
function createToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// Удаляем пароль из данных пользователя
function publicUser(user) {
  const { password_hash, ...safeUser } = user;
  return safeUser;
}

// РЕГИСТРАЦИЯ
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

const requestedLanguage = req.body.language || "ru";
const language =
  requestedLanguage === "tj" ? "tg" : requestedLanguage;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Заполните имя, email и пароль",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Пароль должен содержать минимум 8 символов",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Введите корректный email",
      });
    }

    if (!["ru", "en", "tg"].includes(language)) {
      return res.status(400).json({
        success: false,
        message: "Неподдерживаемый язык",
      });
    }

    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Пользователь с таким email уже существует",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, language)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, language, avatar_url, created_at`,
      [name.trim(), normalizedEmail, passwordHash, language]
    );

    const user = result.rows[0];
    const token = createToken(user);

    return res.status(201).json({
      success: true,
      message: "Регистрация прошла успешно",
      token,
      user,
    });
  } catch (error) {
    console.error("Ошибка регистрации:", error);

    return res.status(500).json({
      success: false,
      message: "Не удалось зарегистрировать пользователя",
    });
  }
});

// ВХОД
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Введите email и пароль",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Неверный email или пароль",
      });
    }

    const user = result.rows[0];

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Неверный email или пароль",
      });
    }

    const token = createToken(user);

    return res.json({
      success: true,
      message: "Вход выполнен успешно",
      token,
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Ошибка входа:", error);

    return res.status(500).json({
      success: false,
      message: "Не удалось выполнить вход",
    });
  }
});

// ПРОВЕРКА ТЕКУЩЕГО ПОЛЬЗОВАТЕЛЯ
router.get("/me", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Необходима авторизация",
      });
    }

    const token = authHeader.split(" ")[1];

    let decoded;

    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      return res.status(401).json({
        success: false,
        message: "Сессия истекла или недействительна",
      });
    }

    const result = await pool.query(
      `SELECT id, name, email, role, language, avatar_url, created_at
       FROM users
       WHERE id = $1`,
      [decoded.id]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Пользователь не найден",
      });
    }

    return res.json({
      success: true,
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Ошибка проверки авторизации:", error);

    return res.status(500).json({
      success: false,
      message: "Не удалось проверить авторизацию",
    });
  }
});

export default router;
