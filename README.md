# 🩺 Skinova AI - Smart Skin Health Screening Platform

An AI-powered dermatology screening application that helps users analyze skin conditions using deep learning and connect with dermatologists for consultation.

![Skinova AI](https://img.shields.io/badge/Skinova-AI%20Powered-teal?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.10+-blue?style=flat-square&logo=python)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat-square&logo=fastapi)
![TensorFlow](https://img.shields.io/badge/TensorFlow-2.18-FF6F00?style=flat-square&logo=tensorflow)

---

## ✨ Features

### 🔬 AI Skin Analysis
- Upload skin images for instant AI-powered screening
- MobileNetV2-based deep learning model for skin condition classification
- Supports multiple skin conditions: Chickenpox, Ringworm, Vascular Lesions
- Confidence scores and detailed predictions
- Symptom description in multiple languages (English, Tamil)

### 👨‍⚕️ Doctor Dashboard
- Dedicated doctor portal for managing appointments
- Accept/Reject appointment requests with notes
- View patient information and medical history
- Real-time notifications for new appointments

### 📅 Appointment Booking System
- Book appointments with nearby dermatologists
- GPS-based doctor discovery
- Filter by specialization, fee, and availability
- SMS and in-app notifications (Twilio integration)
- Appointment status tracking (Pending, Accepted, Rejected, Cancelled)

### 👤 Patient Dashboard
- Personal health dashboard
- View screening history and reports
- Track appointments and notifications
- Dark/Light theme support
- Multi-language support (English, Tamil)

### ⚙️ Settings & Personalization
- Profile management
- Dark/Light/System theme modes
- Language selection (English, Tamil)
- Notification preferences
- Privacy and security settings

---

## 🏗️ Architecture

```
skinova-ai/
├── backend/                    # FastAPI Backend
│   ├── app/
│   │   ├── ai/                 # ML Model & Predictions
│   │   │   ├── model.py        # MobileNetV2 model
│   │   │   ├── predict.py      # Inference engine
│   │   │   ├── preprocess.py   # Image preprocessing
│   │   │   └── train.py        # Model training
│   │   ├── core/               # Config & Notifications
│   │   ├── database/           # MongoDB/SQLite connection
│   │   ├── routes/             # API Endpoints
│   │   ├── schemas/            # Pydantic models
│   │   └── services/           # Business logic
│   └── requirements.txt
├── src/                        # React Frontend
│   ├── components/             # Reusable components
│   ├── context/                # App context (theme, i18n)
│   ├── pages/                  # Page components
│   ├── services/               # API services
│   └── App.css                 # Global styles
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- MongoDB (optional, falls back to SQLite)
- TensorFlow 2.18+

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your configurations

# Start the server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup

```bash
# Navigate to project root
cd skinova-ai

# Install dependencies
npm install

# Start development server
npm run dev
```

### Access the Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000
- **API Documentation:** http://localhost:8000/docs

---

## 🔧 Environment Variables

Create a `.env` file in the backend directory:

```env
# Database
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=skinova_db

# Twilio SMS (Optional - for appointment notifications)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_phone_number

# Security
SECRET_KEY=your_secret_key_here
```

---

## 📱 Screenshots

### Patient Dashboard
- Health statistics overview
- Quick access to skin analysis
- Recent activity tracking

### AI Skin Analysis
- Image upload with drag & drop
- Symptom description in preferred language
- Real-time prediction results

### Doctor Portal
- Appointment management
- Patient information view
- Accept/Reject with notes

### Settings
- Theme customization (Dark/Light)
- Language selection (English/Tamil)
- Profile management

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 19 | UI Framework |
| Vite | Build Tool |
| React Router v7 | Routing |
| Lucide React | Icons |
| CSS Variables | Theming |

### Backend
| Technology | Purpose |
|------------|---------|
| FastAPI | REST API Framework |
| TensorFlow/Keras | Deep Learning |
| MobileNetV2 | Image Classification |
| MongoDB | Primary Database |
| SQLite | Fallback Database |
| Twilio | SMS Notifications |

### AI/ML
| Component | Details |
|-----------|---------|
| Model | MobileNetV2 (Transfer Learning) |
| Input | 224x224 RGB Images |
| Classes | Chickenpox, Ringworm, Vascular Lesion |
| Accuracy | ~85% on validation set |

---

## 📊 API Endpoints

### Authentication
```
POST /api/auth/register     - Register new user
POST /api/auth/login        - User login
GET  /api/auth/dashboard    - Get user dashboard
```

### Doctors
```
GET  /api/doctors           - List all doctors
POST /api/doctors/register  - Register as doctor
POST /api/doctors/login     - Doctor login
GET  /api/doctors/me        - Get doctor profile
GET  /api/doctors/dashboard - Doctor dashboard stats
```

### Appointments
```
GET    /api/appointments              - List appointments
POST   /api/appointments              - Create appointment
PATCH  /api/appointments/{id}/status  - Update status (doctor)
GET    /api/appointments/doctor       - Doctor's appointments
GET    /api/appointments/notifications - Get notifications
```

### Skin Analysis
```
POST /api/skin/analyze   - Analyze skin image
GET  /api/skin/history   - Get analysis history
```

---

## 🌐 Internationalization

The app supports multiple languages:

| Language | Code | Status |
|----------|------|--------|
| English | `en` | ✅ Complete |
| Tamil | `ta` | ✅ Complete |
| Hindi | `hi` | 🚧 Planned |

---

## 🎨 Theming

Three theme modes available:

1. **Light Mode** - Default bright theme
2. **Dark Mode** - Dark navy/slate theme
3. **System Default** - Follows OS preference

Themes use CSS variables for instant switching without page reload.

---

## 🔒 Security Features

- Password hashing with PBKDF2-HMAC-SHA256
- JWT-like token authentication
- CORS protection
- Input validation with Pydantic
- Secure file upload handling

---

## 📈 Performance Optimizations

- **Model Warmup:** TensorFlow model pre-loaded on server startup
- **Lazy Imports:** TensorFlow loaded only when needed
- **Caching:** Model cached in memory for faster inference
- **Proxy:** Vite proxy for API calls (no CORS issues)
- **Optimized Images:** MobileNetV2 for fast inference (~1-2 seconds)

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **Aarthi** - *Developer* - [722007aarthi](https://github.com/722007aarthi)

---

## 🙏 Acknowledgments

- TensorFlow team for MobileNetV2
- FastAPI for the excellent framework
- React team for the amazing UI library
- All contributors and testers

---

## 📞 Support

For support, email: 722007aarthi@gmail.com

---

> ⚠️ **Disclaimer:** Skinova AI provides informational screening support only, not a medical diagnosis. Always consult a qualified dermatologist for medical advice and treatment.
