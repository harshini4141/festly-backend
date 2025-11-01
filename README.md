# Festly Backend API


Admin: admin@festly.com / admin123
Customer: john@example.com / password123
Vendor: mike@example.com / password123

Free Express.js backend for Festly event management platform.

## 🚀 Quick Start

### Local Development

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Run the server:**
   ```bash
   npm start
   ```

   Server will run on: `http://localhost:3000`

3. **Development mode (auto-reload):**
   ```bash
   npm run dev
   ```

## 📡 API Endpoints

### Base URL
- **Local:** `http://localhost:3000`
- **Production:** `https://your-app-name.onrender.com`

### Vendors

#### Create Vendor
```http
POST /api/vendors
Content-Type: application/json

{
  "name": "ABC Caterers",
  "serviceType": "Caterer",
  "location": "Mumbai",
  "contact": {
    "phone": "9876543210",
    "email": "abc@example.com"
  }
}
```

#### Get All Vendors
```http
GET /api/vendors
```

#### Get Single Vendor
```http
GET /api/vendors/:id
```

#### Match Vendors
```http
GET /api/vendors/match?location=Mumbai&serviceType=Caterer
```

### Orders

#### Create Order
```http
POST /api/orders
Content-Type: application/json

{
  "name": "John Doe",
  "eventType": "Caterer",
  "location": "Mumbai",
  "date": "2025-12-25",
  "budget": "50000",
  "details": "Wedding reception"
}
```

#### Get All Orders
```http
GET /api/orders
```

## 🌐 Deploy to Render.com (FREE)

### Step 1: Push to GitHub

1. **Initialize git (if not already done):**
   ```bash
   cd backend
   git init
   git add .
   git commit -m "Initial backend setup"
   ```

2. **Create a new repository on GitHub** (https://github.com/new)
   - Name: `festly-backend`
   - Make it Public or Private

3. **Push to GitHub:**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/festly-backend.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Deploy on Render

1. **Go to Render.com:** https://render.com
2. **Sign up/Login** (free with GitHub)
3. **Click "New +"** → **"Web Service"**
4. **Connect your GitHub repository** (`festly-backend`)
5. **Configure:**
   - **Name:** `festly-api` (or any name)
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Select **"Free"** (no credit card required!)
6. **Click "Create Web Service"**

### Step 3: Get Your API URL

After deployment (takes 2-3 minutes), you'll get a URL like:
```
https://festly-api.onrender.com
```

### Step 4: Update Frontend

Update your frontend `.env` file:
```env
VITE_API_BASE_URL=https://festly-api.onrender.com
```

Rebuild and redeploy frontend:
```bash
cd ../frontend
npm run build
firebase deploy --only hosting
```

## ⚠️ Important Notes

### Free Tier Limitations
- ✅ **Completely FREE** - No credit card required
- ✅ **750 hours/month** - More than enough
- ⚠️ **Spins down after 15 minutes of inactivity** - First request after inactivity takes 30-60 seconds
- ✅ **100GB bandwidth/month** - Sufficient for small apps

### Data Storage
- Uses **in-memory storage** (data resets on server restart)
- For persistent data, consider:
  - **MongoDB Atlas** (free 512MB)
  - **PostgreSQL on Render** (free tier available)
  - **Supabase** (free tier with PostgreSQL)

## 🔧 Add Database (Optional)

### Using MongoDB Atlas (Free)

1. **Install mongoose:**
   ```bash
   npm install mongoose
   ```

2. **Sign up at:** https://www.mongodb.com/cloud/atlas/register
3. **Create free cluster**
4. **Get connection string**
5. **Add to Render environment variables:**
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/festly
   ```

## 📊 Testing

Test your API:
```bash
# Local
curl http://localhost:3000/health

# Production
curl https://your-app-name.onrender.com/health
```

## 🛠️ Troubleshooting

### Server not starting?
- Check Node version: `node --version` (requires 18+)
- Check port availability
- Check logs on Render dashboard

### CORS errors?
- CORS is enabled for all origins
- Check if API URL is correct in frontend

### Slow first request?
- Normal on free tier (cold start)
- Server spins down after 15 minutes inactivity
- Consider upgrading to paid tier ($7/month) for always-on

## 📝 Environment Variables

Create `.env` file for local development:
```env
PORT=3000
NODE_ENV=development
```

On Render, add environment variables in the dashboard.

## 🔒 Security

For production:
- Add rate limiting
- Implement authentication
- Validate all inputs
- Use environment variables for secrets
- Enable HTTPS (automatic on Render)

## 📚 Alternative Free Hosting Options

### 1. **Railway.app**
- $5 free credit/month
- No credit card for trial
- Similar to Render

### 2. **Fly.io**
- Free tier: 3 shared-cpu VMs
- Better for always-on apps

### 3. **Vercel** (for serverless functions)
- 100GB bandwidth/month
- Requires converting to serverless functions

### 4. **Cyclic.sh**
- Free tier available
- AWS-based

## 🎯 Next Steps

1. ✅ Deploy to Render
2. ✅ Get API URL
3. ✅ Update frontend `.env`
4. ✅ Test endpoints
5. ⚠️ Consider adding database for persistence
6. ⚠️ Add authentication if needed

---

**Need help?** Check the deployment guide above or raise an issue!
