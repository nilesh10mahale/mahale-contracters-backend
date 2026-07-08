# Mahale Contracters - Backend API

Backend server for the [Mahale Contracters](https://nilesh10mahale.github.io/mahale-contracters-website/) website. Handles contact form submissions and provides an admin dashboard for managing messages.

## Features

- **Contact Form API** - Receives and stores contact form submissions
- **Admin Dashboard** - Clean, dark/gold themed dashboard to view messages
- **JWT Authentication** - Secure admin access with token-based auth
- **MongoDB Atlas** - Cloud database for storing messages
- **Rate Limiting** - Protects against spam and abuse
- **CORS Enabled** - Configured for GitHub Pages frontend
- **Production Ready** - Helmet security headers, error handling, validation

## Project Structure

```
mahale-contracters-backend/
├── server.js              # Main Express server
├── models/
│   └── ContactMessage.js  # Mongoose schema for messages
├── routes/
│   ├── contact.js         # POST /api/contact
│   └── admin.js           # Admin login & messages API
├── middleware/
│   └── auth.js            # JWT authentication middleware
├── public/
│   └── admin.html         # Admin dashboard (single-page)
├── package.json
├── .env.example           # Environment variables template
├── .gitignore
├── Procfile               # For Railway/Heroku deployment
├── railway.json           # Railway deployment config
└── README.md
```

## Setup & Installation

### 1. Clone the repository

```bash
git clone https://github.com/nilesh10mahale/mahale-contracters-backend.git
cd mahale-contracters-backend
npm install
```

### 2. Set up MongoDB Atlas (Free Tier)

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account and a free cluster (M0)
3. Create a database user (username + password)
4. Whitelist IP `0.0.0.0/0` (allows access from anywhere - needed for Railway)
5. Get your connection string from "Connect > Drivers"

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your MongoDB URI and a strong JWT secret:

```env
MONGODB_URI=mongodb+srv://youruser:yourpass@cluster0.xxxxx.mongodb.net/mahale-contracters?retryWrites=true&w=majority
JWT_SECRET=your-strong-random-secret-key
PORT=3000
ADMIN_USERNAME=admin
ADMIN_PASSWORD=mahale@2024
FRONTEND_URL=https://nilesh10mahale.github.io
```

### 4. Run locally

```bash
npm run dev    # Development with auto-restart
npm start      # Production mode
```

Visit: `http://localhost:3000/admin` for the dashboard

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Health check & API info | No |
| POST | `/api/contact` | Submit contact form | No |
| POST | `/api/admin/login` | Admin login (returns JWT) | No |
| GET | `/api/admin/messages` | Get all messages | JWT |
| DELETE | `/api/admin/messages/:id` | Delete a message | JWT |
| GET | `/admin` | Admin dashboard page | No (JWT in browser) |

### POST /api/contact - Request Body

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "message": "I need a quote for house construction."
}
```

### POST /api/admin/login - Request Body

```json
{
  "username": "admin",
  "password": "mahale@2024"
}
```

## Deploy to Railway

### Option 1: One-Click Deploy

1. Go to [Railway](https://railway.app)
2. Click "New Project" > "Deploy from GitHub repo"
3. Select `mahale-contracters-backend`
4. Add environment variables in Railway dashboard:
   - `MONGODB_URI` - Your MongoDB Atlas connection string
   - `JWT_SECRET` - A strong random secret
   - `ADMIN_USERNAME` - admin
   - `ADMIN_PASSWORD` - mahale@2024
   - `FRONTEND_URL` - https://nilesh10mahale.github.io
5. Railway will auto-deploy and give you a URL like `https://mahale-backend.up.railway.app`

### Option 2: Railway CLI

```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

## Frontend Integration

Update the contact form in your frontend website to POST to the backend:

```javascript
const BACKEND_URL = 'https://your-railway-url.up.railway.app';

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = {
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    message: document.getElementById('message').value
  };
  try {
    const response = await fetch(`${BACKEND_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    const data = await response.json();
    if (data.success) { alert('Message sent successfully!'); form.reset(); }
    else { alert(data.error || 'Something went wrong'); }
  } catch (error) { alert('Failed to send message. Please try again.'); }
});
```

## Admin Credentials

- **URL:** `https://your-domain.up.railway.app/admin`
- **Username:** `admin`
- **Password:** `mahale@2024`

> Change these in production by updating the environment variables.

## Contact

- **Email:** mahalesunil71@gmail.com
- **Phone:** 9322404134
- **Website:** https://nilesh10mahale.github.io/mahale-contracters-website/

## License

MIT
