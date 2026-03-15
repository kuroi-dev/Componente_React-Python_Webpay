from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import webpay_router
from database.db import engine, Base

# Crear tablas en la base de datos
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Webpay Payment API",
    description="API para procesar pagos con Webpay",
    version="1.0.0"
)

# Configuración CORS
origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:8080",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir routers
app.include_router(webpay_router, prefix="/api/webpay", tags=["Webpay"])

@app.get("/")
async def root():
    return {
        "message": "Webpay Payment API",
        "status": "active",
        "version": "1.0.0"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
