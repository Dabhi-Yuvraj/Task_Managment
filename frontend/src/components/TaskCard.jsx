import "./TaskCard.css";

function TaskCard({ task, onClick }) {
    return (
        <div className="task-card" onClick={onClick}>
            <h3>{task.title}</h3>

            <p>{task.description || "No description"}</p>

            <p><strong>Status:</strong> {task.status}</p>

            <p><strong>Priority:</strong> {task.priority}</p>

            <p>
                <strong>Due Date:</strong>{" "}
                {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString()
                    : "No due date"}
            </p>

            <p>
                <strong>Assigned To:</strong>{" "}
                {task.assignedTo?.name || "Not assigned"}
            </p>
        </div>
    );
}

export default TaskCard;