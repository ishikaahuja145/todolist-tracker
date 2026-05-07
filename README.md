# Bloom Todo

A simple pink, purple, and light-blue todo application built with HTML, CSS, JavaScript, Node.js, Express, MongoDB, JWT authentication, and Mongoose.

## Features

- Register and login with JWT authentication
- Create, complete, and delete personal tasks
- Switch between day preview and month preview
- Dashboard completion percentage for the selected day
- Three stored score buckets:
  - 50% completed: 10 points
  - 80% completed: 20 points
  - 100% completed: 30 points
- Monthly progress sheet generated from stored daily progress records

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and update values if needed:

   ```bash
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/todo_progress_app
   JWT_SECRET=replace-this-with-a-long-random-secret
   ```

3. Make sure MongoDB is running locally or update `MONGODB_URI` to your MongoDB connection string.

4. Start the app:

   ```bash
   npm start
   ```

5. Open:

   ```text
   http://localhost:3000
   ```

## Development

Use this command if you want auto-restart while editing:

```bash
npm run dev
```
