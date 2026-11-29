
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine

from app.models import User, Ticket
from app.models.ticket_message import TicketMessage

from app.routers.auth import router as auth_router
from app.routers.tickets import router as tickets_router
from app.routers.users import router as users_router


# Create database tables
Base.metadata.create_all(bind=engine)


# Create FastAPI application
app = FastAPI(
    title="Support Ticket Management System",
    description="Backend API for Support Ticket Management",
    version="1.0.0"
)


# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:4200",
        "http://127.0.0.1:4200"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register routers
app.include_router(auth_router)
app.include_router(tickets_router)
app.include_router(users_router)


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "Support Ticket Backend is running!",
        "status": "success"
    }


# Health endpoint
@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
