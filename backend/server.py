from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os
import logging
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from routes.auth_routes import router as auth_router
from routes.room_routes import router as room_router
from routes.booking_routes import router as booking_router
from routes.admin_routes import router as admin_router
from routes.staff_routes import router as staff_router

app = FastAPI(title="Hotel Management System API")

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]
app.state.db = db

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(room_router)
app.include_router(booking_router)
app.include_router(admin_router)
app.include_router(staff_router)

@app.get("/api/")
async def root():
    return {"message": "Hotel Management System API", "status": "running"}

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
