import express from "express";

import {
    createTask,
    getAllTasks,
    getMyTasks,
    getBoardTasks,
    updateTask,
    deleteTask,
    addTaskComment
} from "../controllers/taskController.js";

import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin APIs
router.post("/", protect, createTask);
router.get("/", protect, authorizeRoles("admin"), getAllTasks);
router.delete("/:id", protect, authorizeRoles("admin"), deleteTask);

// User APIs
router.get("/my", protect, getMyTasks);
router.get("/board/:boardId", protect, getBoardTasks);
router.put("/:id", protect, updateTask);
router.post("/:id/comments", protect, addTaskComment);

export default router;