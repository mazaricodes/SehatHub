from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import triage, mediscan, labsense, nutriscan, skinsense, session, chatbot
from services.session_store import init_logs_dir

app = FastAPI(title="SehatHub AI API")

@app.on_event("startup")
async def startup_event():
    init_logs_dir()

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(triage.router, prefix="/api/triage", tags=["Triage"])
app.include_router(mediscan.router, prefix="/api/mediscan", tags=["MediScan"])
app.include_router(labsense.router, prefix="/api/labsense", tags=["LabSense"])
app.include_router(nutriscan.router, prefix="/api/nutriscan", tags=["NutriScan"])
app.include_router(skinsense.router, prefix="/api/skinsense", tags=["SkinSense"])
app.include_router(session.router, prefix="/api/session", tags=["Session"])
app.include_router(chatbot.router, prefix="/api/chatbot", tags=["Chatbot"])

@app.get("/")
def read_root():
    return {"status": "SehatHub AI Backend is running"}

from fastapi import Request
from fastapi.responses import JSONResponse

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    import traceback
    traceback.print_exc()
    return JSONResponse(
        status_code=500,
        content={"detail": "Something went wrong, please try again"},
    )
