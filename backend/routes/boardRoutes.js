
import express from "express";

import {
    createBoard,
    getAllBoards,
    getMyBoards,
    updateBoard,
    deleteBoard,
    addBoardMember,
    removeBoardMember
} from "../controllers/boardController.js";

import {
    protect,
    authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin routes
router.post("/", protect, authorizeRoles("admin"), createBoard);
router.get("/", protect, authorizeRoles("admin"), getAllBoards);
router.put("/:id", protect, authorizeRoles("admin"), updateBoard);
router.delete("/:id", protect, authorizeRoles("admin"), deleteBoard);

router.post("/:id/members", protect, authorizeRoles("admin"), addBoardMember);
router.delete("/:id/members/:memberId", protect, authorizeRoles("admin"), removeBoardMember);

// User route
router.get("/my", protect, getMyBoards);

export default router;
