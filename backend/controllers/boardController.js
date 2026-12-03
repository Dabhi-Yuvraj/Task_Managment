
import Board from "../models/Board.js";
import User from "../models/User.js";

// Create Board (Admin)
export const createBoard = async (req, res) => {
    try {
        const { title, description, members = [] } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                message: "Board title is required"
            });
        }

        const validMembers = await User.find({
            _id: { $in: members }
        }).select("_id");

        if (validMembers.length !== new Set(members.map(String)).size) {
            return res.status(400).json({
                success: false,
                message: "One or more members are invalid"
            });
        }

        const board = await Board.create({
            title,
            description,
            members,
            createdBy: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Board created successfully",
            data: { board }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Boards (Admin)
export const getAllBoards = async (req, res) => {
    try {
        const boards = await Board.find()
            .populate("members", "name email")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: { boards }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get My Boards (User)
export const getMyBoards = async (req, res) => {
    try {
        const boards = await Board.find({
            members: req.user._id
        })
            .populate("members", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: { boards }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Board (Admin)
export const updateBoard = async (req, res) => {
    try {
        const { title, description } = req.body;

        const board = await Board.findByIdAndUpdate(
            req.params.id,
            { title, description },
            { new: true, runValidators: true }
        );

        if (!board) {
            return res.status(404).json({
                success: false,
                message: "Board not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Board updated successfully",
            data: { board }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete Board (Admin)
export const deleteBoard = async (req, res) => {
    try {
        const board = await Board.findByIdAndDelete(req.params.id);

        if (!board) {
            return res.status(404).json({
                success: false,
                message: "Board not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Board deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Add Member (Admin)
export const addBoardMember = async (req, res) => {
    try {
        const { memberId } = req.body;

        const user = await User.findById(memberId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const board = await Board.findByIdAndUpdate(
            req.params.id,
            { $addToSet: { members: memberId } },
            { new: true }
        ).populate("members", "name email");

        if (!board) {
            return res.status(404).json({
                success: false,
                message: "Board not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Member added successfully",
            data: { board }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Remove Member (Admin)
export const removeBoardMember = async (req, res) => {
    try {
        const { memberId } = req.params;

        const board = await Board.findByIdAndUpdate(
            req.params.id,
            { $pull: { members: memberId } },
            { new: true }
        ).populate("members", "name email");

        if (!board) {
            return res.status(404).json({
                success: false,
                message: "Board not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Member removed successfully",
            data: { board }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

