# Vercel Deployment Guide

## Overview
This guide will help you deploy your YouTube backend to Vercel using serverless functions.

## Prerequisites
- Vercel account (free at vercel.com)
- GitHub account with your code pushed
- MongoDB Atlas cluster (free tier available)
- Cloudinary account for file uploads
- Nodemailer credentials (Gmail/any SMTP service)

## Step-by-Step Deployment

### 1. Prepare Your Repository

```bash
# Push your code to GitHub
git add .
git commit -m "Prepare for Vercel deployment"
git push origin main
```

### 2. Set Up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get your connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority`)
4. **Important**: Use the full connection string including database name

### 3. Connect to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Import your YouTube repository
4. Select project settings

### 4. Set Environment Variables

In Vercel Dashboard → Settings → Environment Variables, add:

```
MONGODB_URI=mongodb+srv://your_username:your_password@cluster.mongodb.net/youtube_db?retryWrites=true&w=majority

JWT_SECRET=your_secure_random_string_here

CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret

EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

CORS_ORIGIN=https://your-frontend-domain.com

NODE_ENV=production
```

### 5. Configure CORS for Frontend

Update `src/app.js`:

```javascript
app.use(cors({
    origin: [
        "http://localhost:3000",  // Local development
        process.env.CORS_ORIGIN    // Production frontend URL
    ],
    credentials: true
}))
```

### 6. Deploy

Click "Deploy" in Vercel dashboard.

Your API will be available at: `https://your-project-name.vercel.app`

## API Endpoints After Deployment

All endpoints follow this pattern:
```
https://your-project-name.vercel.app/api/v1/[resource]
```

### Health Check
```bash
curl https://your-project-name.vercel.app/api/health
```

### Example: Register User
```bash
curl -X POST https://your-project-name.vercel.app/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

## Troubleshooting

### Problem: "Database Connection Failed"
**Solution**: 
- Verify MONGODB_URI is correct
- Check MongoDB Atlas IP whitelist (add 0.0.0.0/0 for Vercel)
- Ensure DATABASE_NAME is part of the URL

### Problem: "Request timeout"
**Solution**:
- Check Vercel logs: `vercel logs`
- Increase timeout in vercel.json (currently set to 60 seconds)
- Optimize database queries

### Problem: "File uploads not working"
**Solution**:
- Vercel doesn't support persistent file storage
- Use Cloudinary for all uploads (already configured)
- Delete the `/public/temp` references from multer.middleware.js
- Store only in Cloudinary, not locally

### Problem: "CORS errors"
**Solution**:
- Update CORS_ORIGIN env variable with your frontend URL
- Remove `origin: "*"` and use environment variable

## View Logs

```bash
# Install Vercel CLI
npm install -g vercel

# View logs
vercel logs [your-project-url]
```

## Local Testing

Before deploying, test locally:

```bash
# Create .env file with development values
npm install
npm run dev
```

Visit: `http://localhost:3000/api/health`

## Important Notes

⚠️ **Vercel Limitations for This Project:**

1. **No persistent file storage** - Use Cloudinary for all files
2. **No background jobs** - Video processing should be offloaded to Cloudinary
3. **Cold starts** - First request might take longer (normal for serverless)
4. **Memory/CPU limits** - Monitor for large file uploads
5. **Function timeout** - Default 60 seconds (configured in vercel.json)

## Recommended Improvements

For better performance with your YouTube project:

1. **Use Cloudinary for:**
   - Video uploads and storage
   - Thumbnail generation
   - Video transcoding

2. **Use MongoDB Atlas for:**
   - All database operations
   - Connection pooling (already configured)

3. **Alternative Hosting (if Vercel issues persist):**
   - Railway.app (best for full Node.js apps)
   - Render.com
   - Fly.io

## Database Connection Pooling

The serverless handler includes connection pooling:
- Max 5 connections per function
- Timeout after 45 seconds of inactivity
- Automatic reconnection on failure

## Redeployment

After each push to GitHub, Vercel automatically redeploys:

```bash
git add .
git commit -m "Update features"
git push origin main
# Vercel automatically deploys!
```

To manually deploy:
```bash
vercel --prod
```

---

**For questions or issues**: Check Vercel documentation or open an issue in the repository.
