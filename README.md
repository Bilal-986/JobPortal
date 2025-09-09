# Job Market Dashboard

A modern, real-time job market analytics dashboard built with Django and React. This application provides comprehensive insights into job market trends, real-time job data, and interactive analytics.

## 🚀 Features

- **Real-time Job Data**: Live job postings from multiple sources
- **Interactive Analytics**: Beautiful charts and trends visualization
- **Modern UI/UX**: Responsive design with animations and glass morphism
- **Advanced Filtering**: Search and filter jobs by various criteria
- **Market Insights**: Comprehensive analytics and market intelligence
- **Job Alerts**: Set up notifications for new opportunities
- **Export Functionality**: Download job data in multiple formats

## 🏗️ Project Structure

```
job-market-dashboard/
├── backend/                 # Django REST API
│   ├── core/               # Django settings and configuration
│   ├── jobs/               # Job-related models, views, and API
│   ├── scrapers/           # Job scraping infrastructure
│   ├── manage.py           # Django management script
│   └── requirements.txt    # Python dependencies
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Main application pages
│   │   ├── store/          # Redux store and API
│   │   ├── types/          # TypeScript type definitions
│   │   └── utils/          # Utility functions
│   ├── package.json        # Node.js dependencies
│   └── vite.config.ts      # Vite configuration
├── .env                    # Environment variables
└── README.md              # This file
```

## 🛠️ Technology Stack

### Backend
- **Django 4.2+**: Web framework
- **Django REST Framework**: API development
- **SQLite**: Database (for development)
- **Celery**: Background task processing
- **Redis**: Caching and message broker

### Frontend
- **React 18**: UI library
- **TypeScript**: Type safety
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Styling framework
- **Redux Toolkit Query**: State management and API
- **Recharts**: Data visualization
- **Lucide React**: Icons

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- Redis (for background tasks)

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd job-market-dashboard/backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv env
   source env/bin/activate  # On Windows: env\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables:**
   ```bash
   cp ../.env.example .env
   # Edit .env with your configuration
   ```

5. **Run database migrations:**
   ```bash
   python manage.py migrate
   ```

6. **Populate initial data:**
   ```bash
   python manage.py populate_jobs
   ```

7. **Start the development server:**
   ```bash
   python manage.py runserver 8001
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd job-market-dashboard/frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   ```
   http://localhost:5174
   ```

## 📊 API Endpoints

### Jobs
- `GET /api/jobs/` - List all jobs with filtering
- `GET /api/jobs/{id}/` - Get job details
- `GET /api/jobs/filters/` - Get available filters

### Analytics
- `GET /api/jobs/stats/` - Get job statistics
- `GET /api/jobs/stats/daily/` - Get daily statistics

## 🎨 Features Overview

### Dashboard
- Real-time job statistics
- Market trends visualization
- Quick action buttons
- Live data indicators

### Job Search
- Advanced filtering options
- Real-time search suggestions
- Pagination support
- Export functionality

### Trends & Analytics
- Interactive charts and graphs
- Market insights
- Skill demand analysis
- Job source distribution

### Modern UI Components
- Glass morphism effects
- Smooth animations
- Responsive design
- Dark/light mode support

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Database
DATABASE_URL=sqlite:///db.sqlite3

# Redis
REDIS_URL=redis://localhost:6379

# Django
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Job Sources
ENABLE_PROVIDER_INDEED=True
ENABLE_PROVIDER_LINKEDIN=True
ENABLE_PROVIDER_GLASSDOOR=True
```

## 📈 Data Sources

The application aggregates job data from multiple sources:
- **LinkedIn Jobs**: Professional networking platform
- **Indeed**: Global job search engine
- **Glassdoor**: Company reviews and job listings
- **GitHub Jobs**: Developer-focused opportunities

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues or have questions:
1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information

---

**Built with ❤️ using modern web technologies** 