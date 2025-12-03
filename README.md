Deployment Manual: Performance Evaluation System
This manual provides a step-by-step guide to deploying the Performance Evaluation System to a new server. It covers the folder structure, required packages, configurations, and execution steps.
1. Folder Structure
The project consists of two main applications: the Client (Frontend) and the Server (Backend).
performance-eval-app/
├── client/                 # Frontend Application (React + Vite)
│   ├── dist/               # Compiled production files (created after build)
│   ├── public/             # Static assets
│   ├── src/                # Source code (Components, Context, Pages)
│   ├── package.json        # Frontend dependencies
│   ├── tsconfig.json       # TypeScript configuration
│   └── vite.config.ts      # Vite build configuration
│
└── server/                 # Backend Application (Node.js + Express)
    ├── prisma/             # Database configuration
    │   ├── schema.prisma   # Database schema definition
    │   └── dev.db          # SQLite database file (generated)
    ├── src/                # Source code (API routes, Seed script)
    ├── .env                # Environment variables (Must be created)
    ├── package.json        # Backend dependencies
    └── tsconfig.json       # TypeScript configuration
2. Required Packages & Tools
Ensure the following software is installed on the target server before deployment:
System Requirements
•	Operating System: Windows, Linux (Ubuntu/Debian recommended), or macOS.
•	Node.js: Version 18.0.0 or higher (LTS recommended).
•	npm: Version 9.0.0 or higher (usually comes with Node.js).
•	Git: To clone the repository.
•	PM2 (Optional but recommended): For managing the backend process in production.
Application Dependencies
These will be installed automatically via npm install, but here are the key libraries used:
•	Frontend: react, react-dom, react-router-dom, axios, lucide-react, recharts, jspdf, tailwindcss.
•	Backend: express, 
 
prisma, @prisma/client, cors, dotenv, ts-node.
3. Configuration
You must configure the environment variables for the backend to function correctly.
Backend Configuration (
 
server/.env)
Create a file named 
 
.env in the server/ directory with the following content:
# Port for the backend server to listen on
PORT=3000
# Database connection string
# For SQLite (default):
DATABASE_URL="file:./dev.db"
# For PostgreSQL (Production alternative):
# DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public"
4. Step-by-Step Deployment Guide
Step 1: Get the Code
Clone the repository to your server:
git clone <your-repository-url>
cd performance-eval-app
________________________________________
Step 2: Deploy Backend (Server)
1.	Navigate to the server directory:
cd server
2.	Install Dependencies:
npm install
3.	Create Environment File: Create the 
 
.env file as described in the Configuration section above.
4.	Initialize Database: Run the following commands to generate the client, create tables, and seed initial data:
# Generate Prisma Client
npx prisma generate
# Run Migrations (creates database tables)
npx prisma migrate deploy
# Seed Database (adds default questions, weights, departments)
npx ts-node src/seed.ts
5.	Start the Server:
Option A: Development Mode (for testing)
npm run dev
Option B: Production Mode (using PM2)
# Install PM2 globally if not already installed
npm install -g pm2
# Start the server
pm2 start src/index.ts --interpreter ./node_modules/.bin/ts-node --name "perf-eval-backend"
# Save process list to restart on reboot
pm2 save
The backend is now running at http://localhost:3000.
________________________________________
Step 3: Deploy Frontend (Client)
1.	Navigate to the client directory:
cd ../client
2.	Install Dependencies:
npm install
3.	Build for Production: This compiles the React app into optimized static files.
npm run build
This creates a dist folder in client/dist.
4.	Serve the Application: You need a web server to serve the static files in the dist folder.
Option A: Using serve (Quick & Easy)
npm install -g serve
serve -s dist -l 5173
Access the app at http://localhost:5173.
Option B: Using Nginx (Recommended for Production) Configure Nginx to serve the dist folder and proxy API requests to the backend.
Example Nginx Configuration:
server {
    listen 80;
    server_name your-domain.com;
    # Frontend
    location / {
        root /path/to/performance-eval-app/client/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
    # Backend API Proxy
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
5. Verification
1.	Open your browser and go to your server's URL (e.g., http://localhost:5173 or your domain).
2.	Log in as Admin using the password: admin123.
3.	Go to Settings to verify that Departments and Questions are loaded from the database.
4.	Go to Dashboard to verify that charts and analytics are loading.
6. Troubleshooting
•	"Failed to fetch" error: Ensure the backend server is running on port 3000. Check firewall settings to allow traffic on ports 3000 and 5173 (or 80).
•	Database errors: Delete the 
 
server/dev.db file and re-run the Initialize Database commands (Step 2.4) to reset the database.
•	White screen: If using Nginx/Apache, ensure you have the try_files directive configured to handle client-side routing (SPA).
