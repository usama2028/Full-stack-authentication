# Authentication System

A full-stack authentication app with user registration, login, JWT tokens, and protected routes.

## ✨ Features

- User registration with email validation
- Secure login with JWT tokens
- Password hashing (bcrypt)
- Profile image upload (Cloudinary)
- Token refresh mechanism
- Protected routes
- HTTP-only cookies
- Auto token refresh on 401

## 🛠 Tech Stack

**Backend:** Node.js, Express, MongoDB, JWT, bcrypt, Multer, Cloudinary  
**Frontend:** React, Vite, Axios, React Router, Context API

## 📁 Folder Structure

```
Authentication/
├── Backend/              # Express API server
│   ├── src/
│   │   ├── app.js
│   │   ├── controller/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── router/
│   │   └── utils/
│   ├── .env
│   └── package.json
└── frontend/            # React Vite app
    ├── src/
    │   ├── pages/
    │   ├── components/
    │   ├── context/
    │   └── services/
    └── package.json
```

## 🚀 Quick Start

### Backend Setup
```bash
cd Backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Visit: `http://localhost:5173`

## 🔧 Environment Variables (Backend)

```env
MONGO_URI=mongodb://localhost:27017
DB_NAME=auth_system
PORT=5000
CORS_ORIGIN=http://localhost:5173

ACCESS_TOKEN_SECRET=your_secret_key_here
ACCESS_TOKEN_EXPIRES_IN=1h

REFRESH_TOKEN_SECRET=your_refresh_secret_here
REFRESH_TOKEN_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/users/register` | No | Register new user |
| POST | `/api/v1/users/login` | No | Login user |
| POST | `/api/v1/users/logout` | Yes | Logout user |
| POST | `/api/v1/users/refresh-token` | No | Refresh access token |
| GET | `/api/v1/users/profile` | Yes | Get user profile |

## 🔐 Authentication Flow

1. **Register** → User creates account → Redirects to login
2. **Login** → Get access + refresh tokens (in cookies) → Stored in localStorage
3. **Protected Request** → Send token in Authorization header
4. **Token Expires** → Auto refresh via interceptor
5. **Logout** → Clear tokens and session

## 🧪 Test Endpoints (Postman)

### Register
```
POST http://localhost:5000/api/v1/users/register
Body: Form Data
- username: testuser
- email: test@example.com
- password: TestPass123
- profileImage: (select image)
```

### Login
```
POST http://localhost:5000/api/v1/users/login
Body: JSON
{
  "email": "test@example.com",
  "password": "TestPass123"
}
```

### Get Profile
```
GET http://localhost:5000/api/v1/users/profile
Headers: Authorization: Bearer {accessToken}
```

## 🐛 Troubleshooting

| Error | Solution |
|-------|----------|
| MongoDB connection fails | Ensure MongoDB is running or check MONGO_URI |
| CORS error | Verify CORS_ORIGIN matches frontend URL (http://localhost:5173) |
| Cloudinary upload fails | Check Cloudinary credentials and file size (<5MB) |
| 401 Unauthorized | Login again or clear localStorage + cookies |
| Port already in use | Kill process on port 5000 |

## 📚 Project Structure Details

**Backend Routes:** `/src/router/user.route.js`  
**Auth Middleware:** `/src/middleware/auth.middleware.js`  
**Error Handler:** `/src/middleware/errorHandling.middleware.js`  
**API Interceptor:** `/frontend/src/services/api.js`  
**Auth Context:** `/frontend/src/context/AuthContext.jsx`

## 🔑 Key Points

- Passwords hashed with bcrypt (10 rounds)
- Tokens in HTTP-only cookies (secure)
- Frontend stores accessToken in localStorage
- Auto retry failed requests with token refresh
- Input validation on both client & server
- Profile image optional during registration

---

**Status:** ✅ Complete  
**Version:** 1.0.0
