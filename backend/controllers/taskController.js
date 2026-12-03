import Task from "../models/Task.js";
import Board from "../models/Board.js";
import User from "../models/User.js";

// Create Task
export const createTask = async (req, res) => {
    try {
        const { title, description, boardId, assignedTo, priority, dueDate } = req.body;

        if (!title || !boardId || !assignedTo) {
            return res.status(400).json({
                success: false,
                message: "Title, board and assigned user are required"
            });
        }

        const board = await Board.findById(boardId);

        if (!board) {
            return res.status(404).json({
                success: false,
                message: "Board not found"
            });
        }

        const user = await User.findById(assignedTo);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Assigned user not found"
            });
        }

        // Admin can assign any registered user.
        // Normal users can assign only board members.
        if (
            req.user.role !== "admin" &&
            (
                !board.members.some(member =>
                    member.toString() === req.user._id.toString()
                ) ||
                !board.members.some(member =>
                    member.toString() === assignedTo.toString()
                )
            )
        ) {
            return res.status(403).json({
                success: false,
                message: "You can assign tasks only to board members"
            });
        }

        const task = await Task.create({
            title,
            description,
            board: boardId,
            assignedTo,
            createdBy: req.user._id,
            priority: priority || "medium",
            dueDate: dueDate || null
        });

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: { task }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Tasks

export const getAllTasks = async (req, res) => {
    try {
        const { status, priority, sortBy } = req.query;

        const filter = {};

        if (status) filter.status = status;
        if (priority) filter.priority = priority;

        const sortOptions = {
            newest: { createdAt: -1 },
            oldest: { createdAt: 1 },
            dueDate: { dueDate: 1 }
        };

        const sort = sortOptions[sortBy] || { createdAt: -1 };

        const tasks = await Task.find(filter)
            .populate("board", "title")
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email")
            .sort(sort);

        return res.status(200).json({
            success: true,
            data: {
                totalTasks: tasks.length,
                tasks
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get My Tasks
export const getMyTasks = async (req, res) => {
    try {
        const { status, priority, sortBy } = req.query;

        const boards = await Board.find({
            members: req.user._id
        }).select("_id");

        const boardIds = boards.map(board => board._id);

        const filter = {
            board: { $in: boardIds },
            assignedTo: req.user._id
        };

        if (status) filter.status = status.trim().toLowerCase();
        if (priority) filter.priority = priority.trim().toLowerCase();

        const sortOptions = {
            newest: { createdAt: -1 },
            oldest: { createdAt: 1 },
            dueDate: { dueDate: 1 }
        };

        const sort = sortOptions[sortBy] || { createdAt: -1 };

        const tasks = await Task.find(filter)
            .populate("board", "title")
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email")
            .sort(sort);

        return res.status(200).json({
            success: true,
            data: {
                totalTasks: tasks.length,
                tasks
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



// Update Task
export const updateTask = async (req, res) => {
    try {
        const { title, description, status } = req.body;

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const isAdmin = req.user.role === "admin";

        const isAssignedUser =
            task.assignedTo.toString() === req.user._id.toString();

        // Only Admin or Assigned User can update
        if (!isAdmin && !isAssignedUser) {
            return res.status(403).json({
                success: false,
                message: "You can update only tasks assigned to you"
            });
        }

        // Normal User can update only status
        if (!isAdmin && (title !== undefined || description !== undefined)) {
            return res.status(403).json({
                success: false,
                message: "You can only update task status"
            });
        }

        // Admin can update title and description
        if (isAdmin) {
            if (title !== undefined) {
                if (!title.trim()) {
                    return res.status(400).json({
                        success: false,
                        message: "Task title cannot be empty"
                    });
                }

                task.title = title.trim();
            }

            if (description !== undefined) {
                task.description = description;
            }
        }

        // Admin and Assigned User can update status
        if (status !== undefined) {
            if (!["todo", "in-progress", "completed"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid task status"
                });
            }

            task.status = status;
        }

        await task.save();

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: { task }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Delete Task
export const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        // Only Admin can delete tasks
        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can delete tasks"
            });
        }

        await Task.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Add Task Comment
export const addTaskComment = async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment is required"
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const isAdmin = req.user.role === "admin";

        const isAssignedUser =
            task.assignedTo.toString() === req.user._id.toString();

        // Only Admin or Assigned User can comment
        if (!isAdmin && !isAssignedUser) {
            return res.status(403).json({
                success: false,
                message: "Only admin or assigned user can comment"
            });
        }

        task.comments.push({
            user: req.user._id,
            text: text.trim()
        });

        await task.save();

        return res.status(201).json({
            success: true,
            message: "Comment added successfully",
            data: { task }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



// Get Tasks By Board
export const getBoardTasks = async (req, res) => {
    try {
        const { boardId } = req.params;
        const { status, priority, sortBy } = req.query;

        const board = await Board.findById(boardId);

        if (!board) {
            return res.status(404).json({
                success: false,
                message: "Board not found"
            });
        }

        // Check board membership
        const isAdmin = req.user.role === "admin";

        const isMember = board.members.some(
            member => member.toString() === req.user._id.toString()
        );

        if (!isAdmin && !isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this board"
            });
        }

        const filter = {
            board: boardId
        };

        if (status) filter.status = status.trim().toLowerCase();
        if (priority) filter.priority = priority.trim().toLowerCase();

        const sortOptions = {
            newest: { createdAt: -1 },
            oldest: { createdAt: 1 },
            dueDate: { dueDate: 1 }
        };

        const sort = sortOptions[sortBy] || { createdAt: -1 };

        const tasks = await Task.find(filter)
            .populate("board", "title")
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email")
            .sort(sort);

        return res.status(200).json({
            success: true,
            data: {
                totalTasks: tasks.length,
                tasks
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
