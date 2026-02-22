
import os
from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, DateTime, ForeignKey, Enum as SQLEnum
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
import fitz # PyMuPDF
from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel
from typing import List, Optional
import enum

# --- CONFIG & DATABASE ---
DATABASE_URL = "sqlite:///./docseal.db"
SECRET_KEY = "docseal_secret_enterprise_2024"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

Base = declarative_base()
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class DocStatus(str, enum.Enum):
    PENDING = "PENDING"
    SIGNED = "SIGNED"
    REJECTED = "REJECTED"

# --- MODELS ---
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)

class Document(Base):
    __tablename__ = "documents"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    file_path = Column(String)
    status = Column(SQLEnum(DocStatus), default=DocStatus.PENDING)
    owner_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True, index=True)
    doc_id = Column(Integer, ForeignKey("documents.id"))
    action = Column(String)
    user_id = Column(Integer)
    ip_address = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

# --- UTILS ---
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- APP SETUP ---
app = FastAPI(title="DocSeal API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- ENDPOINTS ---

@app.post("/api/auth/register")
def register(user: dict, db: Session = Depends(get_db)):
    hashed_pwd = pwd_context.hash(user['password'])
    db_user = User(name=user['name'], email=user['email'], hashed_password=hashed_pwd)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/api/docs/upload")
async def upload_document(file: UploadFile = File(...), owner_id: int = 1, db: Session = Depends(get_db)):
    file_path = f"storage/{file.filename}"
    os.makedirs("storage", exist_ok=True)
    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())
    
    db_doc = Document(title=file.filename, file_path=file_path, owner_id=owner_id)
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)
    
    # Audit log
    audit = AuditLog(doc_id=db_doc.id, action="Upload", user_id=owner_id, ip_address="127.0.0.1")
    db.add(audit)
    db.commit()
    
    return db_doc

@app.get("/api/docs")
def list_docs(owner_id: int = 1, db: Session = Depends(get_db)):
    return db.query(Document).filter(Document.owner_id == owner_id).all()

@app.post("/api/signatures/finalize")
def finalize_doc(doc_id: int, x: float, y: float, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # PDF Manipulation Logic with PyMuPDF
    try:
        doc_pdf = fitz.open(doc.file_path)
        page = doc_pdf[0] # Assuming page 1
        # Convert relative coordinates to PDF points
        rect = page.rect
        point = fitz.Point(x * rect.width / 100, y * rect.height / 100)
        
        # Add visual indicator/text as signature
        page.insert_text(point, "Digitally Signed by DocSeal", color=(0, 0, 1), fontsize=12)
        
        signed_path = doc.file_path.replace(".pdf", "_signed.pdf")
        doc_pdf.save(signed_path)
        doc_pdf.close()
        
        doc.status = DocStatus.SIGNED
        doc.file_path = signed_path
        db.commit()
        
        return {"message": "Document signed successfully", "url": signed_path}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
