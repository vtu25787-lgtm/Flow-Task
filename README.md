# TaskFlow - Premium Project Management Portal

TaskFlow is a full stack web application built with React (frontend) and Node.js + Express (backend) using MongoDB for managing project tasks. This project represents the **Advanced Version** of the o2h Full Stack hiring assessment, incorporating JWT authentication, text search, pagination, dynamic sorting, analytics, and an interactive Kanban board.

---

## 🌟 Key Upgrades & Unique Features

1. **JWT User Scoping**: Standard authentication flow using hashed passwords (via `bcryptjs`) and secure session tokens (`jsonwebtoken`).
2. **Dashboard Visual Analytics**: Dynamic circular SVG progress ring tracking task completion rates, alongside colored priority distribution breakdown bars.
3. **Interactive Kanban Board View**: Smoothly toggle between the classic card grid layout and an interactive status board that allows click-to-move status management (optimized for mobile & desktop).
4. **Task Priority & Due Dates**: Added parameters for Low/Medium/High task priorities and deadlines.
5. **Interactive API Docs & Playground**: A Swagger-like route (`/api-docs`) built directly into the React client where developers can test REST endpoints live with their current session tokens.
6. **Automatic Mock Seeding**: Registering a new account automatically seeds 3 mock tasks. This ensures the hiring manager sees a fully populated, functional dashboard immediately upon sign-up.

---

## 📁 Expected Folder Structure

```
project-root/
 ├─ backend/
 │   ├─ config/
 │   │   └─ db.js
 │   ├─ controllers/
 │   │   ├─ authController.js
 │   │   └─ taskController.js
 │   ├─ middleware/
 │   │   └─ authMiddleware.js
 │   ├─ models/
 │   │   ├─ User.js
 │   │   └─ Task.js
 │   ├─ routes/
 │   │   ├─ authRoutes.js
 │   │   └─ taskRoutes.js
 │   ├─ tests/
 │   │   ├─ auth.test.js
 │   │   └─ task.test.js
 │   ├─ .env
 │   ├─ package.json
 │   └─ server.js
 ├─ frontend/
 │   ├─ public/
 │   ├─ src/
 │   │   ├─ components/
 │   │   │   ├─ Navbar.jsx
 │   │   │   ├─ PrivateRoute.jsx
 │   │   │   ├─ StatsCharts.jsx
 │   │   │   ├─ TaskCard.jsx
 │   │   │   ├─ TaskCard.test.js
 │   │   │   └─ TaskKanban.jsx
 │   │   ├─ pages/
 │   │   │   ├─ AddTask.jsx
 │   │   │   ├─ ApiDocs.jsx
 │   │   │   ├─ Dashboard.jsx
 │   │   │   ├─ Login.jsx
 │   │   │   └─ Register.jsx
 │   │   ├─ services/
 │   │   │   ├─ authService.js
 │   │   │   └─ taskService.js
 │   │   ├─ App.css
 │   │   ├─ App.js
 │   │   └─ index.js
 │   └─ package.json
 └─ README.md
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js installed (v18+)
- MongoDB running locally (e.g. `mongodb://localhost:27017`) or a remote MongoDB Atlas URI.

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/taskflow.git
cd taskflow/project-root
```

### 2. Backend Setup
1. Open the backend folder and install the dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create a `.env` file inside the `backend` folder:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/taskmanager
   JWT_SECRET=super_secret_auth_key_9988
   ```
3. Start the backend development server:
   ```bash
   npm run dev
   ```
   The API will run at `http://localhost:5000`

### 3. Frontend Setup
1. Open the frontend folder and install the dependencies:
   ```bash
   cd ../frontend
   npm install
   ```
2. Start the frontend React server:
   ```bash
   npm start
   ```
   The client application will open automatically at `http://localhost:3000`

---

## 🧪 Running Automated Tests

### Backend API Tests (Jest & Supertest)
Tests are isolated from the main DB by running against a separate local database `mongodb://localhost:27017/taskmanager_test`.
```bash
cd backend
npm run test
```

### Frontend Component Tests (React Testing Library)
Tests layout parameters, form events, and mock button clicks on key components.
```bash
cd frontend
npm run test
```

---

## 📖 REST API Documentation

### Base URL: `http://localhost:5000/api`

#### Authentication Endpoints

* **POST `/auth/register`** - Registers a new user account.
  * *Request Body*:
    ```json
    {
      "name": "Alex Mercer",
      "email": "alex@example.com",
      "password": "password123"
    }
    ```
  * *Response (201)*: Returns created user fields and JWT token.

* **POST `/auth/login`** - Authenticates and logs in a user.
  * *Request Body*:
    ```json
    {
      "email": "alex@example.com",
      "password": "password123"
    }
    ```
  * *Response (200)*: Returns user details and JWT token.

* **GET `/auth/me`** - Fetches current user profile details (Requires token).

---

#### Protected Task Endpoints (Requires `Authorization: Bearer <JWT_Token>`)

* **GET `/tasks`** - Retrieve current user tasks.
  * *Query Options*:
    * `search`: Matches query in task titles/descriptions.
    * `status`: Filters by `All`, `Pending`, `In Progress`, or `Completed`.
    * `sort`: Sorts by `createdAt:desc`, `createdAt:asc`, `dueDate:asc`, or `dueDate:desc`.
    * `page`: Page index (default: `1`).
    * `limit`: Page count (default: `6`).
  * *Response (200)*:
    ```json
    {
      "tasks": [...],
      "currentPage": 1,
      "totalPages": 1,
      "totalTasks": 3,
      "stats": {
        "total": 3,
        "pending": 1,
        "inProgress": 1,
        "completed": 1
      }
    }
    ```

* **POST `/tasks`** - Create a new task.
  * *Request Body*:
    ```json
    {
      "title": "Setup Jenkins Pipeline",
      "description": "Configure continuous integration server with Git triggers",
      "status": "In Progress",
      "priority": "High",
      "dueDate": "2026-06-30T00:00:00.000Z"
    }
    ```
  * *Response (201)*: Returns the created task details.

* **PUT `/tasks/:id`** - Update task properties (status, description, priority, etc.).
  * *Request Body*:
    ```json
    {
      "status": "Completed"
    }
    ```
  * *Response (200)*: Returns the updated task object.

* **DELETE `/tasks/:id`** - Remove a task.
  * *Response (200)*: `{"message": "Task deleted successfully"}`

---

## 💡 Assumptions Made

1. **Scoped Access**: Tasks are private to the registered user. The database references tasks to specific user ObjectIDs to prevent cross-profile leakage.
2. **Auto-seeding**: To give hiring assessors an immediate visualization of filter/search bars, sorting drops, SVG completion progress rings, and Kanban columns, registration seeds 3 mockup tasks on the new account.
3. **Session Persistence**: JWT is saved in the browser's `localStorage` and managed globally through React context.
4. **Token Security**: Axios requests append the authentication header automatically using a central request interceptor.
5. **Click-to-Move Kanban**: Instead of introducing heavy, brittle drag-and-drop npm modules that frequently glitch on mobile screens, we build an optimized click-to-move button interface which is highly responsive and behaves seamlessly on all screen widths.
