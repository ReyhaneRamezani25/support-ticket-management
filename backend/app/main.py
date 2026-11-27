
from fastapi import FastAPI

from app.database import Base, engine
from app.models import User, Ticket

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Support Ticket Management System",
    description="Backend API for Support Ticket Management",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Support Ticket Backend is running!",
        "status": "success"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
