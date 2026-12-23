# E-Commerce Shopping App

A full-stack e-commerce web application built using Node.js, Express.js, MongoDB, Mongoose, and EJS.

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Frontend:** EJS, HTML, CSS, JavaScript
- **Authentication:** JSON Web Token (JWT), bcrypt

## Features

- Product listing and management
- Product details and reviews
- User authentication
- MongoDB database integration
- Server-side rendering using EJS

## Prerequisites

Before running the application, install:

- [Node.js](https://nodejs.org/) (v20.19.0 or later recommended)
- npm
- MongoDB Community Server or a MongoDB Atlas account
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Ganesh-Machale/51_Web_Projects.git
```

### 2. Navigate to the project directory

```bash
cd 51_Web_Projects/10-E-Commerce_Shopping_App
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create your `.env` file using the example:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Open `.env` and configure your MongoDB connection:

```env
PORT=5050
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce
```

For MongoDB Atlas, replace the local MongoDB URI with your Atlas connection string.

**Important:** Never commit your actual `.env` file or database credentials.

### 5. Seed the database

Make sure MongoDB is running and your `.env` is configured.

Execute:

```bash
npm run seed
```

This command inserts or updates the default sample products in MongoDB.

You can run the seed command again without creating duplicate copies of the sample products.

### 6. Start the application

```bash
npm start
```

The application will connect to MongoDB and start the Express server.

Open your browser:

```text
http://localhost:5050
```

## Available Scripts

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run seed` | Insert or update sample products |
| `npm start` | Start the development server using Nodemon |

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port used by the Express server | `5050` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/ecommerce` |

## Project Structure

```text
10-E-Commerce_Shopping_App/
│
├── config/
│   └── db.js
│
├── controllers/
├── middleware/
├── models/
├── public/
├── routes/
├── views/
│
├── .env.example
├── .gitignore
├── package.json
├── seed.js
├── server.js
└── README.md
```

## Screenshots

Add genuine screenshots of the running application in a `screenshots/` folder.

Example:

```text
screenshots/
├── homepage.png
├── product-details.png
└── login.png
```

Display them here:

![Homepage](screenshots/homepage.png)

![Product Details](screenshots/product-details.png)

![Login Page](screenshots/login.png)

## Troubleshooting

- **MongoDB connection error:** Ensure MongoDB is running and `MONGO_URI` is correct.
- **Missing environment variables:** Make sure you have created `.env` from `.env.example`.
- **Dependencies missing:** Run `npm install`.
- **Port already in use:** Change the `PORT` value in your `.env` file.
- **No sample products:** Run `npm run seed`.

## Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a new branch.
3. Make your changes.
4. Commit your changes.
5. Push your branch.
6. Open a Pull Request.

## License

This project is licensed under the ISC License.