
import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import TaskCard from "../components/TaskCard";
import TaskDetailModel from "../components/TaskDetailModel";
import CreateTaskModel from "../components/CreateTaskModel";
import { AuthContext } from "../context/AuthContext";
import "./BoardView.css";

function BoardView() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    const [board, setBoard] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);

    const [status, setStatus] = useState("");
    const [priority, setPriority] = useState("");
    const [sortBy, setSortBy] = useState("newest");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    const columns = [
        {
            id: "todo",
            title: "To Do",
            className: "todo-column"
        },
        {
            id: "in-progress",
            title: "In Progress",
            className: "progress-column"
        },
        {
            id: "completed",
            title: "Completed",
            className: "completed-column"
        }
    ];

    // Fetch Board
    const fetchBoard = async () => {
        try {
            const endpoint =
                user?.role === "admin" ? "/boards" : "/boards/my";

            const response = await API.get(endpoint, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const foundBoard = response.data.data.boards.find(
                (item) => item._id === id
            );

            if (!foundBoard) {
                setError("Board not found or you are not a member.");
                return;
            }

            setBoard(foundBoard);
            setError("");
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to load board"
            );
        }
    };

    // Fetch Board Tasks
    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams();

            if (status) params.append("status", status);
            if (priority) params.append("priority", priority);
            if (sortBy) params.append("sortBy", sortBy);

            const response = await API.get(
                `/tasks/board/${id}?${params.toString()}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setTasks(response.data.data.tasks);
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to load tasks"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchBoard();
        }
    }, [id, user]);

    useEffect(() => {
        fetchTasks();
    }, [id, status, priority, sortBy]);

    // Refresh Tasks
    const handleTaskUpdated = async () => {
        await fetchTasks();
    };

    if (!user || (loading && !board)) {
        return <p className="board-loading">Loading board...</p>;
    }

    if (error && !board) {
        return (
            <div className="board-view-container">
                <button
                    className="board-back-btn"
                    onClick={() => navigate("/dashboard")}
                >
                    Back to Dashboard
                </button>

                <p className="board-error">{error}</p>
            </div>
        );
    }

    return (
        <div className="board-view-container">

            <button
                className="board-back-btn"
                onClick={() => navigate("/dashboard")}
            >
                Back to Dashboard
            </button>

            {board && (
                <>
                    {/* Board Details */}
                    <div className="board-view-header">
                        <h2>{board.title}</h2>

                        <p>
                            {board.description || "No description"}
                        </p>

                        <p>
                            <strong>Members:</strong>{" "}
                            {board.members?.length || 0}
                        </p>
                    </div>

                    {/* Board Tasks */}
                    <div className="board-filter-section">

                        <div className="board-task-heading">
                            <h3>Board Tasks</h3>

                            <button
                                className="create-board-task-btn"
                                onClick={() => setShowCreateModal(true)}
                            >
                                + Create Task
                            </button>
                        </div>

                        {/* Filters */}
                        <div className="board-filters">

                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                            >
                                <option value="">All Status</option>
                                <option value="todo">To Do</option>
                                <option value="in-progress">In Progress</option>
                                <option value="completed">Completed</option>
                            </select>

                            <select
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                            >
                                <option value="">All Priority</option>
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>

                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="dueDate">Due Date</option>
                            </select>

                        </div>
                    </div>

                    {error && (
                        <p className="board-error">{error}</p>
                    )}

                    {/* Three Column Kanban Board */}
                    {loading ? (
                        <p className="board-loading">Loading tasks...</p>
                    ) : (
                        <div className="kanban-board">

                            {columns.map((column) => {

                                const columnTasks = tasks.filter(
                                    (task) => task.status === column.id
                                );

                                return (
                                    <div
                                        className={`kanban-column ${column.className}`}
                                        key={column.id}
                                    >

                                        <div className="kanban-column-header">
                                            <h3>{column.title}</h3>

                                            <span className="task-count">
                                                {columnTasks.length}
                                            </span>
                                        </div>

                                        <div className="kanban-column-tasks">

                                            {columnTasks.length > 0 ? (
                                                columnTasks.map((task) => (
                                                    <TaskCard
                                                        key={task._id}
                                                        task={task}
                                                        onClick={() =>
                                                            setSelectedTask(task)
                                                        }
                                                    />
                                                ))
                                            ) : (
                                                <p className="empty-column">
                                                    No tasks available
                                                </p>
                                            )}

                                        </div>
                                    </div>
                                );
                            })}

                        </div>
                    )}
                </>
            )}

            {/* Create Task Modal */}
            {showCreateModal && (
                <CreateTaskModel
                    boardId={id}
                    onClose={() => setShowCreateModal(false)}
                    onTaskCreated={handleTaskUpdated}
                />
            )}

            {/* Task Details Modal */}
            {selectedTask && (
                <TaskDetailModel
                    task={selectedTask}
                    onClose={() => setSelectedTask(null)}
                    onTaskUpdated={handleTaskUpdated}
                />
            )}

        </div>
    );
}

export default BoardView;
