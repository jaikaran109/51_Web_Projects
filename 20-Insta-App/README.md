# 20-Insta-App

A social-media-inspired application with a React frontend and Node.js, Express, and MongoDB backend.

## Technologies Used

**Frontend**
- React
- Vite
- Tailwind CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- CORS
- Helmet
- Express Rate Limit

## Project Structure

```text
20-Insta-App/
├── Backend/
│   ├── config/
│   │   └── db.js
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── Frontend/
│   ├── pages/
│   │   ├── CreatePost.jsx
│   │   └── Feed.jsx
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## Local Development Setup

### Prerequisites

- Node.js and npm
- MongoDB running locally
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/jaikaran109/51_Web_Projects.git
cd 51_Web_Projects/20-Insta-App
```

### 2. Backend Setup

Open a terminal:

```bash
cd Backend
npm install
```

Create your local environment file:

```bash
cp .env.example .env
```

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the backend `.env` file:

```env
PORT=5050
MONGO_URI=mongodb://127.0.0.1:27017/Insta-App
CORS_ORIGINS=http://localhost:5173
```

Start the backend:

```bash
npm start
```

Backend URL: `http://localhost:5050`

### 3. Frontend Setup

Open another terminal from the project root:

```bash
cd Frontend
npm install
```

Create your local environment file:

```bash
cp .env.example .env
```

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the frontend `.env` file:

```env
VITE_API_URL=http://localhost:5050
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

## Environment Variables

### Backend

| Variable | Description | Default |
|---|---|---|
| `PORT` | Backend server port | `5050` |
| `MONGO_URI` | MongoDB connection URL | Local MongoDB URL |
| `CORS_ORIGINS` | Allowed frontend origins, comma-separated | `http://localhost:5173` |

### Frontend

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5050` |

## API Configuration

The frontend uses `VITE_API_URL` to communicate with the backend.

The backend uses `CORS_ORIGINS` to control which frontend origins can access its APIs.

Both configurations can be changed without modifying application source code.

## Important Notes

- Keep `.env` files private. Never commit them.
- Use `.env.example` as the configuration template.
- Ensure MongoDB is running before starting the backend.
- Restart the development server after changing environment variables.

## Author

Jai Karan Gupta

## Contributing

Contributions are welcome. Fork the repository, create a feature branch, and submit a Pull Request.