# Team Task Manager

A Full-Stack Web Application for managing team projects and tasks, built with React, Node.js, Express, and SQLite.

## Features
- **Authentication**: JWT-based signup and login with secure password hashing.
- **Roles**: Admin and Member roles with Role-Based Access Control (RBAC).
- **Projects**: Admins can create projects and add members.
- **Tasks**: Admins can create and assign tasks. Members can update the status of tasks assigned to them.
- **Dashboard**: Track total tasks, pending/in-progress/completed statuses, and overdue tasks.

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- npm

### Installation
1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd task-manager
   ```

2. Install dependencies for both frontend and backend:
   ```bash
   npm run install-all
   ```

3. Setup environment variables (optional for local run since it defaults to SQLite and fallback secrets):
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   JWT_SECRET=your_jwt_secret
   ```

### Running Locally

To run the application locally for development:

1. Open two terminals.
2. In the first terminal, start the backend server:
   ```bash
   npm start
   ```
3. In the second terminal, start the frontend development server:
   ```bash
   cd frontend
   npm run dev
   ```

### Building for Production / Railway Deployment

To build the project for production or to deploy on Railway:

1. Build the project:
   ```bash
   npm run build
   ```
   *This command installs all dependencies, builds the Vite frontend, and copies the static files to the backend `public` folder.*

2. Start the production server:
   ```bash
   npm start
   ```
   *The Express server will now serve both the REST API and the static React frontend on `http://localhost:5000`.*

## Live URL
*(Replace with your Railway URL after deployment)*

## Demo Video
*(Link to demo video here)*
