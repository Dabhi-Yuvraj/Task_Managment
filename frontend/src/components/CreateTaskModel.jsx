
import { useEffect, useState, useContext } from "react";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";
import "./CreateTaskModel.css";

function CreateTaskModel({ boardId, onClose, onTaskCreated }) {
    const { user } = useContext(AuthContext);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [assignedTo, setAssignedTo] = useState("");
    const [priority, setPriority] = useState("medium");
    const [dueDate, setDueDate] = useState("");
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [usersLoading, setUsersLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem("token");

                if (user?.role === "admin") {
                    // Admin can assign any registered user
                    const response = await API.get("/admin/users", {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    });

                    setUsers(response.data.data.users);
                } else {
                    // User can assign only selected board members
                    const response = await API.get("/boards/my", {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    });

                    const selectedBoard = response.data.data.boards.find(
                        (board) => board._id === boardId
                    );

                    if (!selectedBoard) {
                        setError("Board not found or you are not a member.");
                        return;
                    }

                    setUsers(selectedBoard.members || []);
                }
            } catch (error) {
                setError(
                    error.response?.data?.message || "Failed to load users"
                );
            } finally {
                setUsersLoading(false);
            }
        };

        fetchUsers();
    }, [boardId, user]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!boardId) {
            setError("Please select a board first");
            return;
        }

        if (!title.trim() || !assignedTo) {
            setError("Title and assigned user are required");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            await API.post(
                "/tasks",
                {
                    title: title.trim(),
                    description,
                    boardId,
                    assignedTo,
                    priority,
                    dueDate: dueDate || null,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            await onTaskCreated();
            onClose();
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to create task"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="task-modal-overlay">
            <div className="task-modal">
                <h2>Create Task</h2>

                {error && <p className="task-error">{error}</p>}

                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        placeholder="Task Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />

                    <textarea
                        placeholder="Task Description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />

                    <select
                        value={assignedTo}
                        onChange={(e) => setAssignedTo(e.target.value)}
                        required
                        disabled={usersLoading}
                    >
                        <option value="">
                            {usersLoading
                                ? "Loading users..."
                                : "Select Assignee"}
                        </option>

                        {users.map((item) => (
                            <option key={item._id} value={item._id}>
                                {item.name} ({item.email})
                            </option>
                        ))}
                    </select>

                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>

                    <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                    />

                    <div className="task-modal-actions">
                        <button
                            type="submit"
                            disabled={loading || usersLoading}
                        >
                            {loading ? "Creating..." : "Create Task"}
                        </button>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CreateTaskModel;
