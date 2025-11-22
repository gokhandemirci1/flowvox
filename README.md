# Flowbox.ai — AI Solutions Website

A professional, space-themed website for Flowbox.ai featuring an appointment booking system and admin panel.

## 🚀 Features

- **Space-Themed UI**: Dark, futuristic design with animated starry backgrounds and parallax effects
- **Appointment System**: Full-featured appointment booking form with validation
- **Admin Panel**: Secure admin panel with JWT authentication to manage appointments
- **Responsive Design**: Fully responsive design that works on all devices
- **Modern Stack**: FastAPI backend with SQLite database

## 🛠 Tech Stack

- **Backend**: FastAPI (Python)
- **Frontend**: HTML, CSS, JavaScript
- **Database**: SQLite
- **Authentication**: JWT tokens
- **Password Hashing**: bcrypt

## 📁 Project Structure

```
flow_vox_AI/
├── backend/
│   ├── app.py                 # FastAPI application entry point
│   ├── models.py              # SQLAlchemy database models
│   ├── database.py            # Database configuration
│   └── routes/
│       ├── appointments.py    # Appointment API routes
│       └── auth.py            # Authentication routes
├── frontend/
│   ├── index.html             # Home page
│   ├── appointment.html       # Appointment booking page
│   ├── admin-login.html       # Admin login page
│   ├── admin-panel.html       # Admin dashboard
│   ├── style.css              # Space-themed styles
│   └── script.js              # Frontend JavaScript
├── requirements.txt           # Python dependencies
└── README.md                  # This file
```

## 🔧 Installation & Setup

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

### Steps

1. **Clone or navigate to the project directory**

```bash
cd flow_vox_AI
```

2. **Create a virtual environment (recommended)**

```bash
python -m venv venv
```

3. **Activate the virtual environment**

On Windows:
```bash
venv\Scripts\activate
```

On macOS/Linux:
```bash
source venv/bin/activate
```

4. **Install dependencies**

```bash
pip install -r requirements.txt
```

5. **Run the backend server**

```bash
cd backend
python app.py
```

Or using uvicorn directly:
```bash
uvicorn backend.app:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

6. **Open the frontend**

Open `frontend/index.html` in your web browser, or serve it through the FastAPI app (which serves static files on `/` route).

## 🔐 Admin Credentials

- **Email**: `Gokhan@FlowVox.com`
- **Password**: `GGokhan1234`

## 📝 API Endpoints

### Public Endpoints

- `POST /api/appointment` - Create a new appointment
  - Body: `{ name, phone, email, service_type, appointment_date, appointment_time, notes }`

### Admin Endpoints (Requires Authentication)

- `POST /api/admin/login` - Admin login
  - Body: `{ email, password }`
  - Returns: `{ access_token, token_type }`

- `GET /api/appointments` - Get all appointments
  - Headers: `Authorization: Bearer <token>`

- `GET /api/admin/me` - Get current admin info
  - Headers: `Authorization: Bearer <token>`

## 🎨 Design Features

- **Space Theme**: Dark background with animated stars and particle effects
- **Gradient Accents**: Purple-blue gradient color scheme
- **Smooth Animations**: CSS animations and transitions throughout
- **Parallax Effects**: Multi-layer star animations
- **Glassmorphism**: Backdrop blur effects on cards and panels
- **Responsive**: Mobile-first design that adapts to all screen sizes

## 🗄 Database

The SQLite database (`flowbox.db`) will be created automatically on first run. It includes:

- **appointments** table: Stores all appointment bookings
- **admins** table: Stores admin user accounts

## 🚢 Deployment

### Production Considerations

1. **Environment Variables**: Set `SECRET_KEY` environment variable for JWT tokens
2. **Database**: Consider using PostgreSQL for production (update `DATABASE_URL` in `database.py`)
3. **CORS**: Update CORS settings in `app.py` to restrict allowed origins
4. **HTTPS**: Use HTTPS in production
5. **Static Files**: Configure proper static file serving for production

### Example Deployment

```bash
# Set secret key
export SECRET_KEY="your-secret-key-here"

# Run with uvicorn
uvicorn backend.app:app --host 0.0.0.0 --port 8000
```

## 📄 License

This project is proprietary and confidential.

## 👤 Contact

For questions or support, please contact Flowbox.ai team.

---

Built with ❤️ for Flowbox.ai

