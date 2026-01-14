📋Task Manager AI
A task management system with strict state rules and AI assistant capabilities.

Project Structure

taskmanager/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AICommandInput.jsx    # AI assistant interface
│   │   │   ├── TaskForm.jsx          # Task creation form
│   │   │   └── TaskList.jsx          # Task listing component
│   │   ├── pages/
│   │   │   ├── TaskDetails.jsx       # Detailed task view
│   │   │   └── TasksPage.jsx         # Main dashboard
│   │   ├── services/
│   │   │   └── aiService.js          # AI integration logic
│   │   └── App.jsx                   # Root component
│   └── package.json
└── backend/
    ├── controllers/
    │   └── taskController.js         # Business logic
    ├── models/
    │   └── Task.js                   # Database schema
    ├── routes/
    │   └── taskRoutes.js             # API endpoints
    ├── services/
    │   └── taskStateMachine.js       # State transition logic
    └── server.js                     # Entry point

📡 API Endpoints
Task Management
GET /api/tasks - Get all tasks

POST /api/tasks - Create new task

GET /api/tasks/:id - Get specific task

PATCH /api/tasks/:id - Update task details

PATCH /api/tasks/:id/state - Update task state

DELETE /api/tasks/:id - Delete task

🚀 Features
Create/Read/Update/Delete tasks

Strict State Rules: Not Started → In Progress → Completed

AI Assistant: Natural language commands via Gemini API

Real-time MongoDB database

Responsive UI with Tailwind CSS

🎨 Design Philosophy & Decisions
1. Visual Identity
Color Palette: Warm amber/yellow gradients promoting focus and positivity

Typography: Clear hierarchy with gradient text effects for visual interest

Animations: Smooth transitions (300ms) for all state changes

Icons: Consistent Lucide React iconography throughout

2. User Experience Principles
Inline Editing: Direct manipulation without modal dialogs

Progressive Disclosure: Show relevant information contextually

Zero-Click Updates: Hover states and intuitive interactions

Mobile-First: Fully responsive across all device sizes

3. Technical Architecture
Component-Based: Reusable, focused React components

Service Layer: Clean separation between UI and business logic

Error Boundaries: Graceful error handling with user-friendly messages

Optimistic Updates: Immediate UI feedback with rollback capability

🛠 Tech Stack
Frontend: React + Tailwind CSS

Backend: Node.js + Express

Database: MongoDB

AI: Google Gemini API

📦 Installation
1. Backend Setup
bash
cd backend
npm install
cp .env.example .env
# Add your MongoDB URI and Gemini API key to .env
npm run dev
2. Frontend Setup
bash
cd frontend
npm install
npm start
3. Database
Start MongoDB locally or use MongoDB Atlas.

🎮 Usage
Create tasks via form or AI command

Move tasks through states using buttons

Talk to AI: "Add task to buy groceries", "Mark task as completed"

All data saved to MongoDB

⚡ State Rules
✅ New tasks start as Not Started

✅ Not Started → In Progress (only)

✅ In Progress → Completed (only)

❌ No backward/skipped transitions

🎨 Theme
Brown/Yellow color scheme for professional look.

🔧 API Endpoints
GET /api/tasks - Get all tasks

POST /api/tasks - Create task

PATCH /api/tasks/:id/state - Update state

DELETE /api/tasks/:id - Delete task

POST /api/ai/command - AI command processing

📁 Project Structure
text
task-manager/
├── backend/      # Node.js API + MongoDB
├── frontend/     # React UI
└── README.md


🚀 Quick Start
bash
# Terminal 1: Start MongoDB
mongod

# Terminal 2: Start backend
cd backend && node server.js

# Terminal 3: Start frontend
cd frontend && npm start
Visit: http://localhost:3000

📝 Note
AI functionality requires Gemini API key. System works fully without AI.