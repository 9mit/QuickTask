# QuickTask - Full-Stack Task Management Application

A modern, full-featured task management application with analytics dashboard, built with React, Node.js, Express, MongoDB, and Python Flask.

![QuickTask Dashboard](docs/dashboard-preview.png)

## 📸 Screenshots

| Login Screen | Productivity Analytics |
|:------------:|:----------------------:|
| ![Login](docs/login-screen.png) | ![Trends](docs/productivity-trends.png) |

## 🌟 Features

### Core Features
- **User Authentication**: Secure JWT-based registration and login
- **Task Management**: Full CRUD operations with validation
- **Filtering & Search**: Filter by status, priority; search by title
- **Sorting**: Sort by creation date, due date, priority
- **Pagination**: Server-side pagination for performance
- **Analytics Dashboard**: Visual insights with interactive charts

### Analytics (Python Microservice)
- **User Statistics**: Total tasks, completed, pending, overdue counts
- **Priority Distribution**: Breakdown by Low/Medium/High
- **Completion Rate**: Percentage tracking
- **Productivity Trends**: Task creation/completion over time

### UI/UX
- 🌙 Modern dark theme with gradient accents
- 📱 Fully responsive design
- ⚡ Smooth animations and transitions
- 🔔 Toast notifications for user feedback

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, Vite, Tailwind CSS, Recharts |
| **Backend** | Node.js, Express 4, Mongoose |
| **Analytics** | Python 3, Flask, PyMongo |
| **Database** | MongoDB Atlas |
| **Auth** | JWT, bcryptjs |

---

## 📁 Project Structure

```
QuickTask/
├── backend/                    # Node.js + Express API
│   ├── src/
│   │   ├── config/db.js       # MongoDB connection
│   │   ├── controllers/       # Route handlers
│   │   ├── middleware/        # Auth, error handling
│   │   ├── models/            # Mongoose schemas
│   │   ├── routes/            # API endpoints
│   │   └── index.js           # Server entry point
│   ├── seed.js                # Sample data script
│   ├── .env.example
│   └── package.json
│
├── analytics/                  # Python Flask microservice
│   ├── app.py                 # Flask app with endpoints
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/                   # React + Vite application
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── context/           # AuthContext for state
│   │   ├── pages/             # Page components
│   │   ├── services/          # API service functions
│   │   └── App.jsx            # Router setup
│   ├── tailwind.config.js
│   └── package.json
│
├── QuickTask.postman_collection.json  # API testing
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- Python 3.9+
- MongoDB Atlas account (free tier)

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/yourusername/QuickTask.git
cd QuickTask
```

### 2️⃣ Configure Environment Variables

**Backend** (`backend/.env`):
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/quicktask
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRE=7d
PORT=5000
FRONTEND_URL=http://localhost:5173
```

**Analytics** (`analytics/.env`):
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/quicktask
PORT=5001
FRONTEND_URL=http://localhost:5173
```

### 3️⃣ Install Dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install

# Analytics
cd ../analytics && pip install -r requirements.txt
```

### 4️⃣ Seed Sample Data (Optional)
```bash
cd backend
node seed.js
```
This creates a demo account: `demo@quicktask.com` / `demo123`

### 5️⃣ Run the Application

```bash
# Terminal 1: Backend API
cd backend && npm run dev

# Terminal 2: Analytics Service
cd analytics && python app.py

# Terminal 3: Frontend
cd frontend && npm run dev
```

### 6️⃣ Open in Browser
Navigate to **http://localhost:5173**

---

## 📡 API Documentation

### Authentication Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/me` | Get current user info |

### Task Endpoints (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks (filter, sort, paginate) |
| POST | `/api/tasks` | Create new task |
| GET | `/api/tasks/:id` | Get task details |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

**Query Parameters for GET /api/tasks:**
- `status`: Todo, In Progress, Completed
- `priority`: Low, Medium, High
- `search`: Search by title
- `sortBy`: createdAt, dueDate, priority
- `sortOrder`: asc, desc
- `page`, `limit`: Pagination

### Analytics Endpoints (Python Service)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics/user/:id` | User statistics |
| GET | `/analytics/productivity/:id?period=` | Trends (day/week/month) |

---

## 🗄️ Database Schema

### User Collection
```javascript
{
  _id: ObjectId,
  name: String (required, max 50),
  email: String (required, unique),
  password: String (hashed, min 6),
  createdAt: Date
}
```

### Task Collection
```javascript
{
  _id: ObjectId,
  title: String (required, max 100),
  description: String (optional, max 500),
  priority: Enum ['Low', 'Medium', 'High'],
  status: Enum ['Todo', 'In Progress', 'Completed'],
  dueDate: Date (optional),
  user: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🧪 API Testing

Import `QuickTask.postman_collection.json` into Postman to test all endpoints.

1. Run "Login User" request first (auto-saves token)
2. Other requests will use the saved token
3. Replace `:taskId` with actual task IDs for single-task operations

---

## 🔒 Security Features

- ✅ Password hashing with bcrypt (salt rounds: 10)
- ✅ JWT tokens with expiration
- ✅ Protected routes with auth middleware
- ✅ Input validation (express-validator)
- ✅ CORS configuration
- ✅ Environment variables for secrets
- ✅ Ownership verification for task operations

---

## ⚠️ Limitations & Assumptions

1. **Single User Ownership**: Tasks belong to one user only (no sharing)
2. **No Email Verification**: Registration doesn't verify email
3. **Client-side Logout**: JWT invalidation is client-side only
4. **Time Zones**: Analytics use UTC timestamps
5. **Rate Limiting**: Not implemented (recommended for production)

---

## 🔮 Future Improvements

- [ ] Email verification for registration
- [ ] Password reset functionality
- [ ] Task sharing between users
- [ ] Real-time updates with WebSockets
- [ ] Push notifications for due dates
- [ ] Export tasks as CSV/PDF
- [ ] Dark mode toggle
- [ ] Docker containerization
- [ ] CI/CD pipeline
- [ ] Unit and integration tests

---

## 📄 License

MIT License - feel free to use this project for learning or production.


