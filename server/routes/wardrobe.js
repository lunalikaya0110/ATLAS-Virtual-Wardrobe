
import express from "express";
import { pool } from "../db.js";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Получить вещи текущего пользователя
router.get("/", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, user_id, category_id, category_name,
              name, description, image_url, color, season,
              size, brand, moderation_status, created_at
       FROM garments
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      items: result.rows,
    });
  } catch (error) {
    console.error("Ошибка загрузки гардероба:", error);
    res.status(500).json({
      success: false,
      message: "Не удалось загрузить гардероб",
    });
  }
});

// Добавить вещь
router.post("/", authenticateToken, async (req, res) => {
  try {
    const {
      name,
      category,
      category_name,
      description,
      image,
      image_url,
      color,
      season,
      size,
      brand,
    } = req.body;

    const itemName = name?.trim();
    const itemImage = image_url || image;
    const itemCategory = category_name || category;

    if (!itemName || !itemImage) {
      return res.status(400).json({
        success: false,
        message: "Укажите название вещи и добавьте фотографию",
      });
    }

    const result = await pool.query(
      `INSERT INTO garments (
        user_id, name, category_name, description,
        image_url, color, season, size, brand,
        moderation_status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending')
      RETURNING *`,
      [
        req.user.id,
        itemName,
        itemCategory || null,
        description || null,
        itemImage,
        color || null,
        season || null,
        size || null,
        brand || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Вещь добавлена в гардероб",
      item: result.rows[0],
    });
  } catch (error) {
    console.error("Ошибка добавления вещи:", error);
    res.status(500).json({
      success: false,
      message: "Не удалось добавить вещь",
    });
  }
});

// Изменить свою вещь
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const {
      name,
      category,
      category_name,
      description,
      image,
      image_url,
      color,
      season,
      size,
      brand,
    } = req.body;

    const itemName = name?.trim();
    const itemImage = image_url || image;
    const itemCategory = category_name || category;

    if (!itemName || !itemImage) {
      return res.status(400).json({
        success: false,
        message: "Укажите название вещи и фотографию",
      });
    }

    const result = await pool.query(
      `UPDATE garments
       SET name = $1,
           category_name = $2,
           description = $3,
           image_url = $4,
           color = $5,
           season = $6,
           size = $7,
           brand = $8,
           moderation_status = 'pending'
       WHERE id = $9 AND user_id = $10
       RETURNING *`,
      [
        itemName,
        itemCategory || null,
        description || null,
        itemImage,
        color || null,
        season || null,
        size || null,
        brand || null,
        req.params.id,
        req.user.id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Вещь не найдена",
      });
    }

    res.json({
      success: true,
      message: "Вещь обновлена",
      item: result.rows[0],
    });
  } catch (error) {
    console.error("Ошибка изменения вещи:", error);
    res.status(500).json({
      success: false,
      message: "Не удалось изменить вещь",
    });
  }
});

// Удалить свою вещь
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM garments
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Вещь не найдена",
      });
    }

    res.json({
      success: true,
      message: "Вещь удалена",
    });
  } catch (error) {
    console.error("Ошибка удаления вещи:", error);
    res.status(500).json({
      success: false,
      message: "Не удалось удалить вещь",
    });
  }
});

// Получить вещи, ожидающие модерации
router.get("/admin/pending", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT garments.*, users.name AS owner_name, users.email AS owner_email
       FROM garments
       JOIN users ON users.id = garments.user_id
       WHERE garments.moderation_status = 'pending'
       ORDER BY garments.created_at ASC`
    );

    res.json({
      success: true,
      items: result.rows,
    });
  } catch (error) {
    console.error("Ошибка загрузки модерации:", error);
    res.status(500).json({
      success: false,
      message: "Не удалось загрузить список модерации",
    });
  }
});

// Одобрить или отклонить вещь
router.patch("/:id/moderation", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Недопустимый статус модерации",
      });
    }

    const result = await pool.query(
      `UPDATE garments
       SET moderation_status = $1
       WHERE id = $2
       RETURNING *`,
      [status, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Вещь не найдена",
      });
    }

    res.json({
      success: true,
      message: "Статус модерации обновлён",
      item: result.rows[0],
    });
  } catch (error) {
    console.error("Ошибка модерации:", error);
    res.status(500).json({
      success: false,
      message: "Не удалось изменить статус",
    });
  }
});

export default router;
