
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";
import "./AllBoards.css";

function AllBoards() {
    const navigate = useNavigate();

    const [boards, setBoards] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("token");

    const fetchBoards = async () => {
        try {
            setError("");

            const response = await API.get("/boards", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setBoards(response.data.data.boards);
        } catch (error) {
            setError(error.response?.data?.message || "Failed to load boards");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBoards();
    }, []);

    // Create / Update Board
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        try {
            setCreating(true);

            if (editingId) {
                await API.put(
                    `/boards/${editingId}`,
                    { title, description },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setMessage("Board updated successfully!");
            } else {
                await API.post(
                    "/boards",
                    { title, description },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setMessage("Board created successfully!");
            }

            setTitle("");
            setDescription("");
            setEditingId(null);

            await fetchBoards();
        } catch (error) {
            setError(error.response?.data?.message || "Failed to save board");
        } finally {
            setCreating(false);
        }
    };

    // Edit Board
    const handleEdit = (board) => {
        setEditingId(board._id);
        setTitle(board.title);
        setDescription(board.description || "");
        setError("");
        setMessage("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Cancel Edit
    const handleCancel = () => {
        setEditingId(null);
        setTitle("");
        setDescription("");
        setError("");
        setMessage("");
    };

    // Delete Board
    const handleDelete = async (boardId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this board?"
        );

        if (!confirmDelete) return;

        try {
            setError("");
            setMessage("");

            await API.delete(`/boards/${boardId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setMessage("Board deleted successfully!");
            await fetchBoards();
        } catch (error) {
            setError(error.response?.data?.message || "Failed to delete board");
        }
    };

    if (loading) {
        return <p className="boards-message">Loading boards...</p>;
    }

    return (
        <div className="all-boards-container">

            <button
                className="back-button"
                onClick={() => navigate("/dashboard")}
            >
                Back to Dashboard
            </button>

            <h2>All Boards</h2>

            {/* Create / Edit Form */}
            <form className="create-board-form" onSubmit={handleSubmit}>
                <h3>{editingId ? "Edit Board" : "Create New Board"}</h3>

                <input
                    type="text"
                    placeholder="Board Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <textarea
                    placeholder="Board Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <div className="form-actions">
                    <button type="submit" disabled={creating}>
                        {creating
                            ? "Saving..."
                            : editingId
                                ? "Update Board"
                                : "Create Board"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            className="cancel-edit-btn"
                            onClick={handleCancel}
                        >
                            Cancel Edit
                        </button>
                    )}
                </div>
            </form>

            {message && <p className="boards-success">{message}</p>}
            {error && <p className="boards-error">{error}</p>}

            <h3>Board List</h3>

            {boards.length === 0 ? (
                <p>No boards found.</p>
            ) : (
                <div className="boards-table-wrapper">
                    <table className="boards-table">
                        <thead>
                            <tr>
                                <th>Board Title</th>
                                <th>Description</th>
                                <th>Members</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {boards.map((board) => (
                                <tr key={board._id}>
                                    <td>{board.title}</td>
                                    <td>{board.description || "No description"}</td>
                                    <td>{board.members?.length || 0}</td>

                                    <td>
                                        <div className="board-actions">
                                            <button
                                                className="manage-members-btn"
                                                onClick={() =>
                                                    navigate(`/admin/boards/${board._id}`)
                                                }
                                            >
                                                Manage Members
                                            </button>

                                            <button
                                                className="edit-board-btn"
                                                onClick={() => handleEdit(board)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="delete-board-btn"
                                                onClick={() => handleDelete(board._id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default AllBoards;
