Udyam Registration Application
This project implements a responsive web application that mimics the first two steps of the Udyam registration process, including Aadhaar and PAN verification, and concludes with a final registration details submission. The application is built with a modern full-stack architecture, featuring a React/Next.js frontend and a Node.js/Express backend with PostgreSQL for data persistence.

Project Overview
The application provides a multi-step form for users to register their Udyam (Micro, Small, and Medium Enterprises) details. It focuses on:

Dynamic UI Rendering: Form fields and validation rules are dynamically rendered.

Real-time Validation: Client-side validation ensures data integrity as users input information.

Backend Integration: API endpoints handle OTP generation/verification, PAN validation, and final form submission.

Data Persistence: All submitted data is securely stored in a PostgreSQL database.

Features
Multi-Step Form: Guides users through distinct stages of registration.

Aadhaar Validation (Step 1): Collects Aadhaar number, name, and PIN code.

OTP Generation & Verification: Simulates sending and verifying OTP for Aadhaar validation.

PIN Code Auto-fill: Integrates with the Postalpincode.in API via a backend proxy to auto-fill city and state based on the entered PIN code.

PAN Verification (Step 2): Collects PAN details, including PAN number, name as per PAN, DOB/DOI, and consent, with real-time validation.

Registration Details (Step 3): Collects final Udyam registration information.

Responsive UI: Designed with a mobile-first approach using Tailwind CSS, ensuring optimal viewing across various devices.

Custom Message Modals: Provides clear success and error feedback to the user.

Thank You Page: Displays a confirmation message upon successful form submission.

Tech Stack
Frontend
React: JavaScript library for building user interfaces.

Next.js: React framework for production-grade applications (used for project setup).

TypeScript: Superset of JavaScript that adds static typing.

Tailwind CSS: Utility-first CSS framework for rapid UI development.

Axios: Promise-based HTTP client for making API requests.

Backend
Node.js: JavaScript runtime environment.

Express.js: Web application framework for Node.js.

Prisma ORM: Next-generation ORM for Node.js and TypeScript, used for database interactions.

PostgreSQL: Powerful, open-source relational database system.

Axios: For making external API calls (e.g., to Postalpincode.in).

Cors: Node.js middleware for enabling Cross-Origin Resource Sharing.

Database
PostgreSQL

Testing
Jest: JavaScript testing framework (for both frontend and backend).

React Testing Library: For testing React components.

Supertest: For testing HTTP assertions in Node.js.

Setup Instructions
Follow these steps to get the application running on your local machine.

Prerequisites
Node.js (LTS version recommended) & npm

PostgreSQL database server (running locally or accessible)

Git

1. Clone the Repository
git clone <your-repository-url>
cd openBiz_assignment

2. Backend Setup
Navigate to the backend directory:

cd backend

2.1. Install Dependencies
npm install

2.2. Configure Environment Variables
Create a .env file in the backend directory:

# .env
DATABASE_URL="postgresql://udyam_user:your_secure_udyam_password@localhost:5432/udyam_db?schema=public"
PORT=5000

Replace udyam_user, your_secure_udyam_password, and udyam_db with your actual PostgreSQL user credentials and the database name you created.

Ensure localhost and 5432 match your PostgreSQL server's host and port.

2.3. Database Migration
If you haven't already, ensure your PostgreSQL user has CREATEDB privileges. Then, apply the Prisma migrations to create your database tables:

npx prisma migrate dev --name init_udyam_schema

If you encounter permission errors, ensure your udyam_user has CREATEDB privileges in your PostgreSQL setup (e.g., via pgAdmin 4).

2.4. Generate Prisma Client
npx prisma generate

3. Frontend Setup
Navigate to the frontend directory:

cd ../frontend

3.1. Install Dependencies
npm install

3.2. Organize MessageModal Component
Ensure the MessageModal component is in its dedicated file:

Create frontend/src/components/MessageModal.tsx.

Move the MessageModalProps interface and MessageModal component's definition from frontend/src/app/page.tsx into this new file.

Ensure MessageModal.tsx has export default MessageModal; at the end.

3.3. Update frontend/src/app/page.tsx
Ensure frontend/src/app/page.tsx imports MessageModal correctly:

// frontend/src/app/page.tsx
import MessageModal from '../components/MessageModal'; // Correct import path
// ... rest of your page.tsx code

Remove the MessageModal definition from page.tsx after moving it.

Running the Application
1. Start the Backend Server
Open a new terminal, navigate to the backend directory, and start the server in development mode:

cd backend
npm run dev

You should see Server running on http://localhost:5000.

2. Start the Frontend Development Server
Open another terminal, navigate to the frontend directory, and start the development server:

cd frontend
npm run dev

You should see Local: http://localhost:3000.

3. Access the Application
Open your web browser and go to http://localhost:3000.

Testing
1. Running Backend Tests
Navigate to the backend directory:

cd backend
npm test

2. Running Frontend Tests
Navigate to the frontend directory:

cd frontend
npm test

Deployment (Bonus)
Dockerization
Build Backend Docker Image
Navigate to the backend directory:

cd backend
docker build -t udyam-backend .

Build Frontend Docker Image
Navigate to the frontend directory:

cd frontend
docker build -t udyam-frontend .

Deploying to Cloud Platforms (Conceptual)
Frontend (Next.js): Can be deployed to platforms like Vercel or Netlify.

Push your frontend code to a Git repository (e.g., GitHub).

Connect your repository to Vercel/Netlify, and they will automatically build and deploy your Next.js application.

Backend (Node.js/Express): Can be deployed to platforms like Heroku or Railway.

Push your backend code to a separate Git repository.

Connect your repository to Heroku/Railway. You might need to configure buildpacks or a Procfile (for Heroku) and set environment variables (DATABASE_URL, PORT).

Evaluation Criteria (from Assignment)
Scraping: Accuracy of extracted fields, handling dynamic content (if any).

UI/UX: Pixel-perfect responsiveness, intuitive error messages, smooth transitions.

Backend: REST API correctness, validation logic, database schema design.

Code: Clean architecture, modular code, proper comments, Git practices.