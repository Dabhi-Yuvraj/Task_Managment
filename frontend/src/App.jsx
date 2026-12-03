
import { Routes, Route, Navigate } from "react-router-dom";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import BoardView from "./pages/BoardView";
import Users from "./pages/admin/Users";
import AllBoards from "./pages/admin/AllBoards";
import ManageBoard from "./pages/admin/ManageBoard";
import AdminTasks from "./pages/admin/AdminTasks";

function App() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" />} />

            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/board/:id" element={<BoardView />} />

            <Route path="/admin/users" element={<Users />} />
            <Route path="/admin/boards" element={<AllBoards />} />
            <Route path="/admin/boards/:id" element={<ManageBoard />} />
            <Route path="/admin/tasks" element={<AdminTasks />} />

            <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
    );
}

export default App;
