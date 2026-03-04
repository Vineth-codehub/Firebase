from pathlib import Path

from fastapi import FastAPI, Depends, Header, HTTPException, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware

import firebase_admin
from firebase_admin import credentials, auth as firebase_auth

app = FastAPI()

# CORS for Vite React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Firebase Admin init (FILE-BASED, no env vars) ---
BASE_DIR = Path(__file__).resolve().parent
SERVICE_ACCOUNT_PATH = BASE_DIR / "serviceAccountKey.json"

if not SERVICE_ACCOUNT_PATH.exists():
    raise RuntimeError(
        f"Missing Firebase Admin key file: {SERVICE_ACCOUNT_PATH}\n"
        "Fix:\n"
        "1) Firebase Console > Project Settings > Service accounts\n"
        "2) Generate new private key\n"
        "3) Save it as backend/serviceAccountKey.json\n"
        "4) Restart uvicorn"
    )

if not firebase_admin._apps:
    cred = credentials.Certificate(str(SERVICE_ACCOUNT_PATH))
    firebase_admin.initialize_app(cred)


# HTTP Bearer security scheme so Swagger "Authorize" works nicely
bearer_scheme = HTTPBearer(auto_error=False)


def verify_token(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)):
    # Log presence of header for debugging (don't log full token)
    if credentials:
        try:
            short = credentials.credentials
            print(
                f"Incoming Authorization header (len={len(short)}): "
                f"{short[:10]}...{short[-8:]}"
            )
        except Exception:
            print("Incoming Authorization header present but could not parse")
    else:
        print("No Authorization header received")

    if not credentials or not credentials.credentials:
        raise HTTPException(status_code=401, detail="Missing Authorization header")

    if credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=401,
            detail="Use: Authorization: Bearer <idToken>",
        )

    token = credentials.credentials
    try:
        return firebase_auth.verify_id_token(token)
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid/expired token: {str(e)}")


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/protected")
def protected(user=Depends(verify_token)):
    return {
        "message": "Authenticated",
        "uid": user.get("uid"),
        "email": user.get("email"),
    }


@app.get("/debug-headers")
def debug_headers(request: Request):
    # Temporary endpoint to inspect incoming request headers (safely masked)
    headers = {}
    for k, v in request.headers.items():
        if k.lower() == "authorization":
            try:
                token = v.split()[1]
                headers[k] = f"Bearer (len={len(token)})"
            except Exception:
                headers[k] = "Bearer (invalid)"
        else:
            headers[k] = v

    # Also echo origin and client info
    return {
        "client": str(request.client),
        "origin": request.headers.get("origin"),
        "headers": headers,
    }