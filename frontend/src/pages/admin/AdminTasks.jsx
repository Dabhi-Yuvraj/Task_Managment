
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";
import "./AdminTasks.css";

import TaskCard from "../../components/TaskCard";
import CreateTaskModel from "../../components/CreateTaskModel";
import TaskDetailModel from "../../components/TaskDetailModel";

function AdminTasks() {
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [boards, setBoards] = useState([]);
    const [selectedBoard, setSelectedBoard] = useState("");
    const [showCreate, setShowCreate] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    const fetchData = async () => {
        try {
            setError("");

            const [taskResponse, boardResponse] = await Promise.all([
                API.get("/tasks", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }),

                API.get("/boards", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }),
            ]);

            setTasks(taskResponse.data.data.tasks);
            setBoards(boardResponse.data.data.boards);
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to load data"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDelete = async (taskId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        try {
            setError("");

            await API.delete(`/tasks/${taskId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (selectedTask?._id === taskId) {
                setSelectedTask(null);
            }

            await fetchData();
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to delete task"
            );
        }
    };

    const handleCreateClick = () => {
        if (!selectedBoard) {
            setError("Please select a board first");
            return;
        }

        setError("");
        setShowCreate(true);
    };

    const filteredTasks = selectedBoard
        ? tasks.filter((task) => {
            const taskBoardId =
                typeof task.board === "object"
                    ? task.board?._id
                    : task.board;

            return taskBoardId === selectedBoard;
        })
        : tasks;

    if (loading) {
        return <p>Loading tasks...</p>;
    }

    return (
        <div className="admin-tasks-container">

            <button
                className="back-button"
                onClick={() => navigate("/dashboard")}
            >
                Back to Dashboard
            </button>

            <h2>Manage Tasks</h2>

            <select
                value={selectedBoard}
                onChange={(e) => {
                    setSelectedBoard(e.target.value);
                    setError("");
                }}
            >
                <option value="">All Boards</option>

                {boards.map((board) => (
                    <option key={board._id} value={board._id}>
                        {board.title}
                    </option>
                ))}
            </select>

            <button onClick={handleCreateClick}>
                Create Task
            </button>

            {error && (
                <p className="task-error">{error}</p>
            )}

            {filteredTasks.length === 0 ? (
                <p>No tasks found.</p>
            ) : (
                filteredTasks.map((task) => (
                    <div key={task._id}>
                        <TaskCard
                            task={task}
                            onClick={() => setSelectedTask(task)}
                        />

                        <button
                            className="delete-task-btn"
                            onClick={() => handleDelete(task._id)}
                        >
                            Delete
                        </button>
                    </div>
                ))
            )}

            {showCreate && (
                <CreateTaskModel
                    boardId={selectedBoard}
                    onClose={() => setShowCreate(false)}
                    onTaskCreated={fetchData}
                />
            )}

            {selectedTask && (
                <TaskDetailModel
                    task={selectedTask}
                    onClose={() => setSelectedTask(null)}
                    onTaskUpdated={fetchData}
                />
            )}

        </div>
    );
}

export default AdminTasks;
