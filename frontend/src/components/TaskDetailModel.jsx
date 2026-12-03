
import { useState, useContext } from "react";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";
import "./TaskDetailModel.css";

function TaskDetailModel({ task, onClose, onTaskUpdated }) {
    const { user } = useContext(AuthContext);

    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [editing, setEditing] = useState(false);

    const [title, setTitle] = useState(task.title || "");
    const [description, setDescription] = useState(task.description || "");
    const [status, setStatus] = useState(task.status || "todo");

    const token = localStorage.getItem("token");

    const isAdmin = user?.role === "admin";

    const assignedUserId =
        task.assignedTo?._id || task.assignedTo;

    const isAssignedUser =
        assignedUserId?.toString() === user?._id?.toString();

    const canEdit = isAdmin || isAssignedUser;
    const canComment = isAdmin || isAssignedUser;

    // Add Comment
    const handleComment = async (e) => {
        e.preventDefault();

        if (!comment.trim()) return;

        try {
            setLoading(true);
            setError("");

            await API.post(
                `/tasks/${task._id}/comments`,
                { text: comment.trim() },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setComment("");
            await onTaskUpdated();
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to add comment"
            );
        } finally {
            setLoading(false);
        }
    };

    // Update Task
    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            // Admin can update title, description and status.
            // Assigned User can update only status.
            const updateData = isAdmin
                ? { title: title.trim(), description, status }
                : { status };

            await API.put(
                `/tasks/${task._id}`,
                updateData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setEditing(false);
            await onTaskUpdated();
            onClose();
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to update task"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="task-detail-overlay">
            <div className="task-detail-modal">

                <button
                    className="task-detail-close"
                    onClick={onClose}
                >
                    X
                </button>

                {editing ? (
                    <>
                        <h2>{isAdmin ? "Edit Task" : "Update Task Status"}</h2>

                        <form onSubmit={handleUpdate}>

                            {isAdmin && (
                                <>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) =>
                                            setTitle(e.target.value)
                                        }
                                        placeholder="Task Title"
                                        required
                                    />

                                    <textarea
                                        value={description}
                                        onChange={(e) =>
                                            setDescription(e.target.value)
                                        }
                                        placeholder="Description"
                                    />
                                </>
                            )}

                            <label>Task Status</label>

                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                            >
                                <option value="todo">To Do</option>
                                <option value="in-progress">In Progress</option>
                                <option value="completed">Completed</option>
                            </select>

                            <button type="submit" disabled={loading}>
                                {loading ? "Updating..." : "Update Task"}
                            </button>

                            <button
                                type="button"
                                onClick={() => setEditing(false)}
                            >
                                Cancel
                            </button>

                        </form>
                    </>
                ) : (
                    <>
                        <h2>{task.title}</h2>

                        <p>
                            {task.description || "No description"}
                        </p>

                        <p>
                            <strong>Status:</strong> {task.status}
                        </p>

                        <p>
                            <strong>Priority:</strong> {task.priority}
                        </p>

                        <p>
                            <strong>Due Date:</strong>{" "}
                            {task.dueDate
                                ? new Date(task.dueDate).toLocaleDateString()
                                : "No due date"}
                        </p>

                        <p>
                            <strong>Assigned To:</strong>{" "}
                            {task.assignedTo?.name || "Unknown"}
                        </p>

                        {canEdit && (
                            <button
                                className="edit-task-btn"
                                onClick={() => setEditing(true)}
                            >
                                {isAdmin ? "Edit Task" : "Update Status"}
                            </button>
                        )}
                    </>
                )}

                {error && (
                    <p className="task-error">{error}</p>
                )}

                <hr />

                <h3>Comments</h3>

                {task.comments?.length > 0 ? (
                    task.comments.map((item, index) => (
                        <div
                            className="task-comment"
                            key={item._id || index}
                        >
                            <strong>
                                {item.user?.name || "User"}
                            </strong>

                            <p>{item.text}</p>
                        </div>
                    ))
                ) : (
                    <p>No comments yet.</p>
                )}

                {canComment && (
                    <form onSubmit={handleComment}>
                        <textarea
                            placeholder="Write a comment..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? "Adding..." : "Add Comment"}
                        </button>
                    </form>
                )}

            </div>
        </div>
    );
}

export default TaskDetailModel;
