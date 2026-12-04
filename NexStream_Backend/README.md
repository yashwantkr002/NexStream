# YouTube Backend

A comprehensive YouTube-like backend API built with Node.js, Express, and MongoDB. This project provides functionality for managing users, videos, comments, likes, subscriptions, playlists, and more.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Getting Started](#getting-started)
- [Database Models](#database-models)
- [Middleware](#middleware)
- [Utilities](#utilities)
- [License](#license)

## Features

- **User Management**: Authentication, registration, profile management with bcrypt password hashing
- **Video Management**: Upload videos, delete videos, retrieve video details with Cloudinary integration
- **Comments**: Add, delete, and manage comments on videos
- **Likes**: Like/unlike functionality for videos and comments
- **Subscriptions**: User subscription management
- **Playlists**: Create and manage video playlists
- **Channels**: Channel-based video organization
- **Video Progress**: Track video watch progress for users
- **Email Notifications**: Send emails using Nodemailer
- **Authentication**: JWT-based authentication and authorization
- **File Upload**: Multipart file handling with Multer
- **Pagination**: Mongoose aggregate pagination for large datasets

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js (v5.1.0)
- **Database**: MongoDB with Mongoose ODM (v8.15.2)
- **Authentication**: JWT (jsonwebtoken), bcrypt
- **File Upload**: Multer (v2.0.1), Cloudinary
- **Email Service**: Nodemailer (v7.0.3)
- **Video Processing**: FFmpeg, ffprobe-client
- **Development**: Nodemon, Prettier
- **Other**: CORS, Cookie-Parser, Body-Parser, Dotenv


## Installation

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or MongoDB connection string
- Cloudinary account for media uploads
- Gmail App Password for email functionality (optional during initial setup)
- Valkey/Redis (optional; local cache fallback is available)

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/yashwantkr002/NexStream.git
   ```

2. Navigate to the backend directory:

   ```bash
   cd NexStream/NexStream_Backend
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create your environment file.

   PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   Linux/macOS:

   ```bash
   cp .env.example .env
   ```

5. Open `.env` and replace the placeholder values with your actual configuration. Never commit this file to GitHub.

6. Start the development server:

   ```bash
   npm run dev
   ```

The backend runs at `http://127.0.0.1:8000` by default, or on the port configured in your `.env` file.


## Environment Variables

Create a `.env` file in the `NexStream_Backend` root directory.

Use `.env.example` as the configuration reference.

### Required Variables

| Variable | Purpose |
|---|---|
| PORT | Backend HTTP server port |
| NODE_ENV | Application environment |
| MONGODB_URI | MongoDB connection string |
| DATABASE_NAME | MongoDB database name |
| ACCESS_TOKEN_SECRET | JWT access-token signing secret |
| REFRESH_TOKEN_SECRET | JWT refresh-token signing secret |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud name |
| CLOUDINARY_API_KEY | Cloudinary API key |
| CLOUDINARY_API_SECRET | Cloudinary API secret |
| EMAIL_USER | Gmail sender account |
| EMAIL_PASS | Gmail application password |
| CORS_ORIGIN | Allowed frontend origins |

### Optional Variables

| Variable | Purpose |
|---|---|
| ACCESS_TOKEN_EXPIRY | Access token lifetime; defaults to `1d` |
| REFRESH_TOKEN_EXPIRY | Refresh token lifetime; defaults to `10d` |
| VALKEY_URL | Valkey/Redis connection URL |
| VERCEL | Vercel environment indicator; set automatically by Vercel |
| FRONTEND_URL | Frontend origin used to generate password-reset links; defaults to `http://localhost:5173` |

### Important Configuration Notes

- Use strong, independently generated secrets for access and refresh tokens.
- Use a Gmail App Password for `EMAIL_PASS`, not your normal Gmail password.
- `CORS_ORIGIN` supports comma-separated frontend origins.
- The Vite development frontend normally runs on port `5173`.
- The local backend development port is configured as `8000`.
- `VALKEY_URL` is optional. The cache module defaults to local Redis.
- Never commit `.env` or real credentials to GitHub.
- Configure production environment variables through the deployment provider.


## Project Structure

```
src/
├── controllers/       # Request handlers for different features
│   ├── user.controller.js
│   ├── video.controller.js
│   ├── comment.controller.js
│   ├── like.controller.js
│   ├── playlist.controller.js
│   ├── subscription.controller.js
│   ├── channel.controller.js
│   └── videoProgress.controller.js
│
├── models/            # Mongoose schemas
│   ├── user.model.js
│   ├── videos.model.js
│   ├── comment.model.js
│   ├── like.model.js
│   ├── playlist.model.js
│   ├── subscription.model.js
│   └── videoProgress.model.js
│
├── routes/            # API route definitions
│   ├── user.route.js
│   ├── video.route.js
│   ├── comment.route.js
│   ├── like.route.js
│   ├── playlist.route.js
│   ├── subscription.route.js
│   ├── channel.route.js
│   └── videoProgress.route.js
│
├── middlewares/       # Custom middleware functions
│   ├── auth.middleware.js
│   └── multer.middleware.js
│
├── db/               # Database configuration
│   └── dbConnect.js
│
├── utils/            # Utility functions
│   ├── ApiError.js
│   ├── ApiResponce.js
│   ├── asyncHandler.js
│   ├── cloudinary.js
│   ├── getVideoDuration.js
│   └── sendEmail.js
│
├── app.js            # Express app configuration
├── index.js          # Server entry point
└── .env              # Environment variables (not in repo)

public/
└── temp/             # Temporary file storage for uploads
```

## API Endpoints

### Users
- `POST /api/v1/users/register` - Register a new user
- `POST /api/v1/users/login` - Login user
- `POST /api/v1/users/logout` - Logout user
- `GET /api/v1/users/profile` - Get user profile
- `PUT /api/v1/users/profile` - Update user profile

### Videos
- `POST /api/v1/videos/upload` - Upload a new video
- `GET /api/v1/videos` - Get all videos
- `GET /api/v1/videos/:id` - Get video details
- `PUT /api/v1/videos/:id` - Update video
- `DELETE /api/v1/videos/:id` - Delete video

### Comments
- `POST /api/v1/comments` - Add comment to video
- `GET /api/v1/comments/:videoId` - Get video comments
- `DELETE /api/v1/comments/:id` - Delete comment

### Likes
- `POST /api/v1/likes` - Like a video/comment
- `DELETE /api/v1/likes/:id` - Unlike

### Subscriptions
- `POST /api/v1/subscriptions` - Subscribe to a channel
- `DELETE /api/v1/subscriptions/:id` - Unsubscribe

### Playlists
- `POST /api/v1/playlists` - Create playlist
- `GET /api/v1/playlists` - Get user playlists
- `PUT /api/v1/playlists/:id` - Update playlist
- `DELETE /api/v1/playlists/:id` - Delete playlist

### Channels
- `GET /api/v1/channels/:id` - Get channel details
- `GET /api/v1/channels/:id/videos` - Get channel videos

### Video Progress
- `POST /api/v1/video-progress` - Update video watch progress
- `GET /api/v1/video-progress/:videoId` - Get video progress


## Getting Started

### 1. Start the backend

Run this command from the `NexStream_Backend` directory:

```bash
npm run dev
```

### 2. Verify server health

Open a second terminal and run:

```powershell
curl.exe http://localhost:8000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "platform": "NexStream",
  "environment": "development"
}
```

The timestamp and uptime fields will vary.

### 3. Test API endpoints

Use Postman or another API client to test authentication, video uploads, comments, likes, subscriptions, playlists, and other endpoints.

Note: User registration requires multipart form data with the required fields and an avatar file. A JSON-only registration request is insufficient.



```bash
# Example: Create a user
curl -X POST http://localhost:8000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

## Database Models

### User
- Email, password (hashed), name, profile picture
- Account creation and update timestamps

### Video
- Title, description, video URL, thumbnail
- Duration, views, upload date
- Owner reference (User ID)

### Comment
- Content, video reference
- Author reference, timestamps

### Like
- Target (video or comment)
- User who liked

### Subscription
- Subscriber and channel owner references

### Playlist
- Name, description
- Video references, owner

### VideoProgress
- User, video references
- Watch duration and timestamp

## Middleware

### Auth Middleware (`auth.middleware.js`)
- Verifies JWT tokens
- Protects routes requiring authentication
- Extracts user information from tokens

### Multer Middleware (`multer.middleware.js`)
- Handles file uploads
- Stores temporary files in `public/temp/`
- Validates file types and sizes

## Utilities

### ApiError.js
- Custom error class for API responses

### ApiResponce.js
- Standardized API response format

### asyncHandler.js
- Wrapper for async route handlers with error handling

### cloudinary.js
- Cloudinary integration for file uploads and management

### getVideoDuration.js
- Extract video duration using FFmpeg

### sendEmail.js
- Email sending functionality with Nodemailer

## Development

### Available Scripts

```bash
npm run dev    # Start development server with auto-reload (Nodemon)
```

### Code Style

The project uses Prettier for code formatting. Configuration is available in the package.json.

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

ISC License - Created by Yashwant Kumar Das

## Author

**Yashwant Kumar Das**

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

**Note**: Make sure all environment variables are properly configured before running the server. Never commit the `.env` file to version control.
