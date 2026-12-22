# Personal Finance Tracker

A full-stack **Personal Finance Tracker** built to help users manage their finances by tracking income, expenses, and transactions in one place. It provides interactive data visualizations through pie charts and bar charts, helping users understand their spending habits and financial activity.

The application includes secure authentication using JSON Web Tokens (JWT), user-specific financial data, and a responsive interface with **Light and Dark Mode**.

---

## Live Demo

- **Frontend:** [Personal Finance Tracker](https://client-pft-p2.vercel.app)
- **Backend API:** [Backend Server](https://pft-p2.onrender.com)

---
## Features

- **User Authentication**
  - User registration and login.
  - Secure authentication using JWT (JSON Web Token).
  - Protected routes for authenticated users.
  - Logout functionality.

- **Dashboard**
  - Overview of total balance.
  - Total income and expenses.
  - Recent transactions.
  - Financial activity summary.

- **Income Management**
  - Add and manage income records.
  - View income transaction history.

- **Expense Management**
  - Add and manage expenses.
  - Track spending across different categories.

- **Transaction Management**
  - View income and expense transactions.
  - Maintain a record of financial activities.

- **Data Visualization**
  - Pie charts for visualizing income and expense distribution.
  - Bar charts for analyzing financial activity.
  - Interactive charts powered by Recharts.

- **Theme Customization**
  - Light Mode.
  - Dark Mode.
  - Responsive and user-friendly interface.

- **Responsive Design**
  - Optimized for desktop, tablet, and mobile devices.

---

## Tech Stack

### Frontend
- **React.js** – Building the user interface.
- **Tailwind CSS** – Styling and responsive design.
- **Recharts** – Data visualization using charts.

### Backend
- **Node.js** – JavaScript runtime environment.
- **Express.js** – Backend framework for REST APIs.
- **MongoDB Atlas** – Cloud database for storing user and transaction data.
- **JWT (JSON Web Token)** – Authentication and authorization.

### Deployment
- **Vercel** – Frontend hosting.
- **Render** – Backend hosting.
- **MongoDB Atlas** – Cloud database hosting.

---

## Project Structure

```text
Personal-Finance-Tracker/
│
├── client/
│   ├── public/
│   ├─ src/
│   │   ├── Auth/
│   │   │   ├── CreateUser.jsx
│   │   │   ├── FrogetPassword.jsx
│   │   │   └── LoginUser.jsx
│   │   ├── Context/
│   │   │   └── AuthContext.jsx
│   │   ├── Pages/
│   │   │   └── UserDashboard.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── env
│
├── server/
│   ├── src/
│   │   ├── config /
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── transactionController.js
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   ├── models/
│   │   │   ├── Trnsaction.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   └── transactionRoutes.js
│   │   └── App.js
│   └── .env
│
└── README.md
```

---

## Installation & Setup

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/SK-123-Coder/PFT-P2.git
```

Navigate to the project directory:

```bash
cd PFT-P2
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the backend directory and configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Start the backend server:

```bash
npm start
```

The backend server will run at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the React development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

---

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key used for JWT authentication |
| `CLIENT_URL` | Frontend URL for CORS configuration |
| `VITE_API_URL` | Backend API base URL for frontend |

**Important:** Never commit your `.env` files or expose sensitive credentials in your repository.

---

## Data Visualization

The application uses **Recharts** to provide interactive financial visualizations.

- **Pie Chart:** Displays income and expense distribution.
- **Bar Chart:** Helps analyze financial activity and compare income and expenses.

These visualizations make it easier to understand financial patterns and monitor spending habits.

---

## Deployment

The application is deployed using the following services:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |

### Frontend Deployment (Vercel)

1. Push the frontend code to GitHub.
2. Import the repository into Vercel.
3. Configure the frontend root directory.
4. Add the `VITE_API_URL` environment variable with your deployed backend URL.
5. Deploy the application.

### Backend Deployment (Render)

1. Push the backend code to GitHub.
2. Create a new Web Service on Render.
3. Configure the backend root directory.
4. Set the build command:

```bash
npm install
```

5. Set the start command according to your project:

```bash
npm start
```

6. Add the required environment variables.
7. Deploy the backend.

### Database Setup (MongoDB Atlas)

1. Create a MongoDB Atlas cluster.
2. Configure database access credentials.
3. Allow network access as required.
4. Copy the MongoDB connection string.
5. Add it to the backend environment variables as `MONGO_URI`.

---

## Future Improvements

- [ ] User can delete existing transactions.
- [ ] Advanced transaction filtering and search.
- [ ] Monthly and yearly financial reports.
- [ ] Budget planning and expense limits.
- [ ] Improved financial insights and analytics.
- [ ] Password reset functionality.
- [ ] Recurring income and expense tracking.

---