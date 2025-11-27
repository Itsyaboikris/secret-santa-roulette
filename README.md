# Secret Santa Roulette 🎅

A full-stack application for managing Secret Santa gift exchanges. Features a modern React frontend and Node.js API backend that randomizes participants and sends email notifications to each person with their Secret Santa assignment.

![Secret Santa Roulette Screenshot](./screenshots/screenshot_1.png)

## Features

- ✅ Modern React + Vite frontend with beautiful UI
- ✅ RESTful Node.js API backend
- ✅ Accepts participants with names and email addresses
- ✅ Randomizes assignments ensuring no one gets themselves
- ✅ Sends beautifully formatted emails to all participants
- ✅ MailHog integration for email testing

## Setup

### Quick Start (Frontend + Backend)

1. **Install all dependencies:**
   ```bash
   npm run install:all
   ```

2. **Configure email settings:**
   - Copy `env.example` to `.env`
   - Choose one of the following options:

   **Option A: Using MailHog for Testing (Recommended for Development)**
   ```bash
   # Start MailHog with Docker Compose
   docker-compose up -d
   
   # Configure .env for MailHog
   SMTP_HOST=localhost
   SMTP_PORT=1025
   SMTP_SECURE=false
   ```
   - Access MailHog web UI at `http://localhost:8025` to view captured emails
   - No authentication required for MailHog

   **Option B: Using Gmail (Production)**
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   ```
   - You'll need to use an [App Password](https://support.google.com/accounts/answer/185833) instead of your regular password
   - Enable 2-factor authentication first, then generate an app password

3. **Start both frontend and backend:**
   ```bash
   npm run dev:all
   ```

   - Frontend will run on `http://localhost:5173`
   - Backend API will run on `http://localhost:3000`

### Alternative: Run Separately

**Backend only:**
```bash
npm start
# or
npm run dev
```

**Frontend only:**
```bash
npm run client
```

**Build frontend for production:**
```bash
npm run client:build
```

## Frontend Usage

1. Open `http://localhost:5173` in your browser
2. Add participants by entering their name and email
3. Click "Start Secret Santa!" to randomize and send emails
4. View the results and email status

The frontend automatically connects to the backend API running on port 3000.

## API Usage

### Create Secret Santa Assignments

**Endpoint:** `POST /api/secret-santa`

**Request Body:**
```json
{
  "participants": [
    {
      "name": "Alice",
      "email": "alice@example.com"
    },
    {
      "name": "Bob",
      "email": "bob@example.com"
    },
    {
      "name": "Charlie",
      "email": "charlie@example.com"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Secret Santa assignments created and emails sent successfully!",
  "assignments": [
    {
      "giver": "Alice",
      "receiver": "Bob"
    },
    {
      "giver": "Bob",
      "receiver": "Charlie"
    },
    {
      "giver": "Charlie",
      "receiver": "Alice"
    }
  ],
  "emailResults": [
    {
      "giver": "alice@example.com",
      "success": true
    },
    {
      "giver": "bob@example.com",
      "success": true
    },
    {
      "giver": "charlie@example.com",
      "success": true
    }
  ]
}
```

### Health Check

**Endpoint:** `GET /health`

Returns the status of the API.

## Example Usage with cURL

```bash
curl -X POST http://localhost:3000/api/secret-santa \
  -H "Content-Type: application/json" \
  -d '{
    "participants": [
      {"name": "Alice", "email": "alice@example.com"},
      {"name": "Bob", "email": "bob@example.com"},
      {"name": "Charlie", "email": "charlie@example.com"}
    ]
  }'
```

## Testing with MailHog

MailHog is included for easy email testing during development:

1. **Start MailHog:**
   ```bash
   docker-compose up -d
   ```

2. **Configure your `.env` file:**
   ```
   SMTP_HOST=localhost
   SMTP_PORT=1025
   SMTP_SECURE=false
   ```

3. **View captured emails:**
   - Open `http://localhost:8025` in your browser
   - All emails sent by the API will appear here
   - No emails are actually sent - perfect for testing!

4. **Stop MailHog:**
   ```bash
   docker-compose down
   ```

## Project Structure

```
EMAIL_ROLUTTE/
├── client/                 # React Vite frontend
│   ├── src/
│   │   ├── App.jsx        # Main application component
│   │   └── App.css        # Styling
│   └── package.json
├── config/                 # Configuration files
│   └── email.js           # Email transporter config
├── routes/                 # API routes
│   └── secretSantaRoutes.js
├── services/              # Business logic
│   ├── secretSantaService.js
│   └── emailService.js
├── utils/                 # Utility functions
│   └── validation.js
├── server.js              # Express server entry point
└── package.json           # Backend dependencies
```

## Requirements

- Node.js (v14 or higher)
- npm or yarn
- Docker and Docker Compose (for MailHog testing, optional)
- Valid SMTP email credentials (for production) OR MailHog (for testing)
- At least 2 participants

## Notes

- The algorithm ensures that no participant gets themselves as their Secret Santa
- All participants receive an email with their assignment
- The API returns the assignments in the response (for verification purposes)
- Duplicate email addresses are not allowed

