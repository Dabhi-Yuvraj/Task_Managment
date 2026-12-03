
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import API from "../services/api";
import "./Dashboard.css";

function Dashboard() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const [boards, setBoards] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const fetchMyBoards = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await API.get("/boards/my", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setBoards(response.data.data.boards);
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to load boards"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user?.role === "user") {
            fetchMyBoards();
        }
    }, [user]);

    if (!user) {
        return <h2>Please login first.</h2>;
    }

    return (
        <div className="dashboard-container">

            {/* Header */}
            <div className="dashboard-header">
                <h1>Task Management Dashboard</h1>
                <button className="logout-btn" onClick={handleLogout}>
                    Logout
                </button>
            </div>

            <h3 className="welcome-text">
                Welcome, {user.name}!
            </h3>

            {/* Admin Dashboard */}
            {user.role === "admin" ? (
                <div className="admin-dashboard">
                    <h2>Admin Dashboard</h2>
                    <p>Manage users, boards and tasks.</p>

                    <div className="admin-actions">
                        <button onClick={() => navigate("/admin/users")}>
                            Manage Users
                        </button>

                        <button onClick={() => navigate("/admin/boards")}>
                            Manage Boards
                        </button>

                        <button onClick={() => navigate("/admin/tasks")}>
                            Manage Tasks
                        </button>
                    </div>
                </div>
            ) : (

                /* User Dashboard */
                <div className="user-dashboard">
                    <h2>User Dashboard</h2>
                    <p>View your boards and manage your tasks.</p>

                    <h3 className="boards-heading">My Boards</h3>

                    {loading ? (
                        <p>Loading boards...</p>
                    ) : error ? (
                        <p className="dashboard-error">{error}</p>
                    ) : boards.length === 0 ? (
                        <p>No boards assigned to you.</p>
                    ) : (
                        <div className="user-boards-list">
                            {boards.map((board) => (
                                <div
                                    className="user-board-card"
                                    key={board._id}
                                >
                                    <h3>{board.title}</h3>

                                    <p>
                                        {board.description || "No description"}
                                    </p>

                                    <button
                                        onClick={() =>
                                            navigate(`/board/${board._id}`)
                                        }
                                    >
                                        View Board
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default Dashboard;
