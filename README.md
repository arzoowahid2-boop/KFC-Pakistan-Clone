# KFC Pakistan Clone

A responsive KFC Pakistan Clone web application developed using HTML, JavaScript, Tailwind CSS, Node.js, Express.js, and MongoDB. The project recreates the main online food ordering experience with product management and order management functionality.

## Project Overview

This project is a web-based food ordering system inspired by KFC Pakistan. Customers can explore menu items, add products to their bucket, and place orders. An admin panel allows product and order management through a MongoDB database.

## Features

### Customer Features
- Responsive homepage and navigation.
- Browse food items and menu categories.
- Search menu products.
- Add and remove products from the bucket.
- Update product quantities.
- Manage favourite products.
- Customer details and checkout process.
- Delivery and pickup order options.
- Order confirmation page.

### Admin Features
- Admin dashboard.
- View customer orders.
- Manage order statuses.
- Add new products.
- Edit product names and prices.
- Delete products.
- Retrieve product and order data from MongoDB.

### Backend Features
- REST API development using Express.js.
- MongoDB Atlas database integration.
- Product CRUD operations.
- Order management APIs.
- 404 Not Found Middleware.
- Error Handling Middleware.

## Technologies Used

| Category | Technology | Purpose |
|---|---|---|
| Frontend | HTML5 | Website structure |
| Frontend | JavaScript | Frontend functionality |
| Frontend | Tailwind CSS v4 | Styling and responsive design |
| Frontend | Font Awesome | Icons |
| Frontend | Fetch API | Sending and receiving data |
| Backend | Node.js | Backend runtime |
| Backend | Express.js | Backend development |
| Backend | REST API | Handling frontend-backend communication |
| Database | MongoDB Atlas | Storing application data |
| Database | Mongoose | Database modeling |

## Project Structure

```text
JS project/
│
├── assets/
├── components/
├── src/
│   └── input.css
│
├── dist/
│   └── output.css
│
├── js/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   │   ├── notFound.js
│   │   └── errorHandler.js
│   ├── app.js
│   ├── package.json
│   └── .env (created locally)
│
├── index.html
├── menu.html
├── bucket.html
├── checkout.html
├── checkout-review.html
├── order-confirmation.html
├── admin.html
├── merch.html
├── reorder.html
│
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

**Note:** The `.env` file must be created locally inside the backend folder. It should never be uploaded to GitHub.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the Project

```bash
cd "JS project"
```

### 3. Install Frontend Dependencies

```bash
npm install
```

### 4. Build Tailwind CSS

```bash
npx.cmd @tailwindcss/cli -i ./src/input.css -o ./dist/output.css --watch
```

### 5. Configure Backend

Open a separate terminal and navigate to the backend folder:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Replace the placeholder with your own MongoDB Atlas connection string. Never upload your actual database credentials to GitHub.

### 6. Start the Backend

Development mode:

```bash
npm.cmd run dev
```

Production mode:

```bash
npm.cmd start
```

### 7. Run the Frontend

Open the project using VS Code Live Server.

## API Endpoints

### Products API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get a single product |
| POST | `/api/products` | Add a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

### Orders API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/orders` | Get all orders |
| POST | `/api/orders` | Create a new order |
| PATCH | `/api/orders/:id/status` | Update order status |

## Middleware

The project uses custom Express.js middleware:

- **404 Not Found Middleware:** Handles requests to routes that do not exist.
- **Error Handling Middleware:** Handles application errors and sends appropriate JSON responses.

## Database

MongoDB Atlas is used to store application data.

Main collections:

- Products
- Orders

Mongoose is used to connect the backend application with MongoDB.

## Security

- Database connection string is stored in environment variables.
- `.env` should not be committed to GitHub.
- `.gitignore` excludes environment files and `node_modules`.

## Future Improvements

- Secure admin authentication.
- Online payment integration.
- Improved order tracking.
- Additional validation and security features.

## Author

Developed as an individual web development project.

## Project Purpose

This project was developed for educational purposes to practice frontend development, backend API development, database integration, and CRUD operations.