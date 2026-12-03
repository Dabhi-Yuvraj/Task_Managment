
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../services/api";
import "./ManageBoard.css";


function ManageBoard() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [board, setBoard] = useState(null);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("token");


    const fetchData = async () => {
        try {
            setError("");

            const [boardResponse, usersResponse] = await Promise.all([
                API.get("/boards", {
                    headers: { Authorization: `Bearer ${token}` },
                }),
                API.get("/admin/users", {
                    headers: { Authorization: `Bearer ${token}` },
                }),
            ]);

            const boards = boardResponse.data.data.boards;
            const allUsers = usersResponse.data.data.users;

            const currentBoard = boards.find((item) => item._id === id);

            if (!currentBoard) {
                setError("Board not found");
                return;
            }

            setBoard(currentBoard);
            setUsers(allUsers);
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to load board details"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    const handleAddMember = async (e) => {
        e.preventDefault();

        if (!selectedUser) {
            setError("Please select a user");
            return;
        }

        try {
            setError("");
            setMessage("");

            await API.post(
                `/boards/${id}/members`,
                { memberId: selectedUser },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            setMessage("Member added successfully!");
            setSelectedUser("");

            await fetchData();
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to add member"
            );
        }
    };

    const handleRemoveMember = async (memberId) => {
        const confirmRemove = window.confirm(
            "Are you sure you want to remove this member?"
        );

        if (!confirmRemove) return;

        try {
            setError("");
            setMessage("");

            await API.delete(
                `/boards/${id}/members/${memberId}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            setMessage("Member removed successfully!");

            await fetchData();
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to remove member"
            );
        }
    };

    if (loading) return <p>Loading board details...</p>;

    if (error && !board) return <p>{error}</p>;

    if (!board) return <p>Board not found.</p>;

    const availableUsers = users.filter(
        (user) =>
            user.role === "user" &&
            !board.members.some((member) => {
                const memberId =
                    typeof member === "object" ? member._id : member;

                return memberId === user._id;
            })
    );

    return (
        <div className="manage-board-container">
            <button
    className="back-button"
    onClick={() => navigate("/admin/boards")}
>
    Back to All Boards
</button>
            <h2>Manage Board Members</h2>

            <div className="manage-board-info">
                <h3>{board.title}</h3>
                <p>{board.description}</p>
            </div>

            {message && <p className="member-success">{message}</p>}
            {error && <p className="member-error">{error}</p>}

            <form className="add-member-form" onSubmit={handleAddMember}>
                <h3>Add Member</h3>

                <select
                    value={selectedUser}
                    onChange={(e) => setSelectedUser(e.target.value)}
                >
                    <option value="">Select User</option>

                    {availableUsers.map((user) => (
                        <option key={user._id} value={user._id}>
                            {user.name} ({user.email})
                        </option>
                    ))}
                </select>

                <button type="submit">Add Member</button>
            </form>

            <h3>Board Members</h3>

            {board.members.length === 0 ? (
                <p>No members added yet.</p>
            ) : (
                <table className="members-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {board.members.map((member) => {
                            const memberId =
                                typeof member === "object"
                                    ? member._id
                                    : member;

                            const memberData = users.find(
                                (user) => user._id === memberId
                            );

                            if (!memberData) return null;

                            return (
                                <tr key={memberId}>
                                    <td>{memberData.name}</td>
                                    <td>{memberData.email}</td>
                                    <td>
                                        <button
                                            className="remove-member-btn"
                                            onClick={() =>
                                                handleRemoveMember(memberId)
                                            }
                                        >
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default ManageBoard;
