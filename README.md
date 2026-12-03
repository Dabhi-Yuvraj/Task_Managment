# Task Management & Collaboration Board

A web-based task management and collaboration application built using **React.js, Node.js, Express.js, and MongoDB**. It allows administrators to manage boards, users, and tasks, while users can collaborate on assigned tasks and track their progress.

## Features

### Admin
- Admin login and authentication.
- Create, update, and delete boards.
- Add or remove members from boards.
- View all registered users.
- Create, update, and delete tasks.
- Assign tasks to any registered user.
- View and filter all tasks.

### User
- User registration and login.
- View boards where they are members.
- Create tasks within their boards.
- Assign tasks to board members.
- View assigned tasks.
- Update the status of assigned tasks.
- Add comments to assigned tasks.
- Filter tasks by status and priority.

### Task Management
- Todo
- In Progress
- Completed
- Priority levels: Low, Medium, High
- Due dates and task assignments
- Task comments

## Technology Stack

**Frontend**
- React.js
- Vite
- React Router DOM
- Axios
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

**Deployment**
- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

## Project Structure

```text
task-managment/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   ├── .env.example
│   ├── index.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd task-managment
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password
```

### 3. Create Admin Account

```bash
npm run create-admin
```

### 4. Start Backend Server

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## API Endpoints

Base URL: `http://localhost:5000/api`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register user |
| POST | `/auth/login` | Login user |
| GET | `/auth/me` | Get logged-in user |

### Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/users` | Get all users |

### Boards

| Method | Endpoint | Description |
|---|---|---|
| POST | `/boards` | Create board |
| GET | `/boards` | Get all boards |
| GET | `/boards/my` | Get user's boards |
| PUT | `/boards/:id` | Update board |
| DELETE | `/boards/:id` | Delete board |
| POST | `/boards/:id/members` | Add board member |
| DELETE | `/boards/:id/members/:memberId` | Remove board member |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tasks` | Create task |
| GET | `/tasks` | Get all tasks (Admin) |
| GET | `/tasks/my` | Get assigned tasks |
| GET | `/tasks/board/:boardId` | Get board tasks |
| PUT | `/tasks/:id` | Update task |
| DELETE | `/tasks/:id` | Delete task |
| POST | `/tasks/:id/comments` | Add task comment |

Protected endpoints require a valid JWT token.

## Environment Variables

| Variable | Description |

PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://dabhiyuvraj058_db_user:9L0rtTeDN0TuykMS@taskmanagementcluster.h2o5c05.mongodb.net/task_management_board?retryWrites=true&w=majority
JWT_SECRET=d6f570bd38995764514a47ca717d46aa45425423984731766ffba6766c65368cbb59bd55af915843e25d9fbd8b79aaf55dcf56a555e9722a0a440f2aacac134d
CLIENT_URL=http://localhost:5173

ADMIN_NAME=Yuvraj
ADMIN_EMAIL=admin@gmail.com
ADMIN_PASSWORD=Admin@123456




## Author

**Yuvraj Dabhi**

GitHub: `ADD_YOUR_GITHUB_PROFILE_URL`

---

*This project was developed as a Task Management & Collaboration Board application.*