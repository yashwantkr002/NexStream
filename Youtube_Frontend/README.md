# YouTube Clone (React + Vite + Node.js/Express)

A full-stack YouTube-like video platform built with React (Vite), Redux Toolkit, Tailwind CSS, and a Node.js/Express backend with MongoDB. Features include video upload, playback, comments, likes/dislikes, playlists, subscriptions, authentication, and more.

---

## Features
- User authentication (register, login, forgot/reset password)
- Video upload, playback, and watch history
- Like, dislike, share, and save videos
- Commenting system with instant updates
- Playlists and subscriptions
- Channel pages with subscriber count
- Responsive, modern UI with Tailwind CSS
- PWA support (installable app)
- Robust error handling and API response structure

---

## Tech Stack
- **Frontend:** React, Vite, Redux Toolkit, Tailwind CSS, Axios
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Media:** Cloudinary for video/image uploads
- **Auth:** JWT, cookies, secure password reset
- **Other:** Vite PWA, ESLint, Prettier

---

## Screenshots
<!-- Add your screenshots to the `screenshots/` folder and update the paths below -->
![Home Page](screenshots/home.png)
![Video Player](screenshots/player.png)

---

## API Documentation
See [API_DOCS.md](API_DOCS.md) for a list of available endpoints and request/response formats.

---

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local or Atlas)
- Cloudinary account (for media uploads)

### Environment Variables
Create a `.env` file in both `Youtube_Backend` and `Youtube_Frontend` as needed.

#### Backend (`Youtube_Backend/.env`):
```
PORT=8000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
CORS_ORIGIN=https://your-frontend-url
```

#### Frontend (`Youtube_Frontend/.env`):
```
VITE_API_BASE_URL=https://your-backend-url/api/v1
```

---

## Running the App

### Backend
```bash
cd Youtube_Backend
npm install
npm run dev
```

### Frontend
```bash
cd Youtube_Frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173` (or your Vite port).

---

## Proxy & CORS
- The frontend uses Vite's dev server proxy for API calls. Adjust `vite.config.js` as needed.
- The backend must have CORS enabled. Example:
  ```js
  app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(',') || '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  ```

---

## Testing
If you have tests, run them with:
```bash
npm test
```

---

## Deployment
- Set all environment variables in your production environment.
- Use a process manager (e.g., PM2) for the backend.
- Use a static host (e.g., Vercel, Netlify) for the frontend, or serve the build from Express.

---

## Folder Structure
```
Youtube_Backend/
  src/
    controllers/
    models/
    routes/
    middlewares/
    utils/
    ...
Youtube_Frontend/
  src/
    components/
    pages/
    store/
    services/
    utils/
    ...
```

---

## Known Issues
- Video upload may fail on slow connections.
- CORS errors if environment variables are not set correctly.

---

## Contributing
Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

---

## Contact
For support, open an issue or email [your-email@example.com](mailto:your-email@example.com).

---

## License
[MIT](LICENSE)
