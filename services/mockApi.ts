
import { DocStatus, Document, AuditLog, Signature, User } from '../types';

/**
 * Since this environment focuses on the frontend React implementation,
 * we provide a robust mock API that simulates the Python FastAPI backend.
 */

const STORAGE_KEY = 'docseal_db';

const getDb = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : {
    users: [],
    documents: [],
    signatures: [],
    auditLogs: []
  };
};

const saveDb = (db: any) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

export const api = {
  // --- AUTH ---
  register: async (userData: any) => {
    const db = getDb();
    const newUser = { ...userData, id: Math.random().toString(36).substr(2, 9), role: 'USER' };
    db.users.push(newUser);
    saveDb(db);
    return newUser;
  },

  login: async (email: string) => {
    const db = getDb();
    const user = db.users.find((u: any) => u.email === email);
    if (!user) throw new Error("User not found");
    return { token: 'mock-jwt-token', user };
  },

  // --- DOCUMENTS ---
  getDocuments: async (userId: string): Promise<Document[]> => {
    const db = getDb();
    return db.documents.filter((d: any) => d.ownerId === userId);
  },

  uploadDocument: async (userId: string, file: File): Promise<Document> => {
    const db = getDb();
    const newDoc: Document = {
      id: Math.random().toString(36).substr(2, 9),
      title: file.name,
      fileName: file.name,
      status: DocStatus.PENDING,
      ownerId: userId,
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString()
    };
    db.documents.push(newDoc);
    
    db.auditLogs.push({
      id: Math.random().toString(36).substr(2, 9),
      docId: newDoc.id,
      action: 'Document Uploaded',
      userId: userId,
      userName: 'Current User',
      ip: '127.0.0.1',
      timestamp: new Date().toISOString()
    });
    
    saveDb(db);
    return newDoc;
  },

  // --- SIGNATURES ---
  saveSignature: async (signatureData: Partial<Signature>): Promise<Signature> => {
    const db = getDb();
    const newSig: Signature = {
      id: Math.random().toString(36).substr(2, 9),
      docId: signatureData.docId!,
      userId: signatureData.userId!,
      x: signatureData.x!,
      y: signatureData.y!,
      page: signatureData.page!,
      status: DocStatus.PENDING,
      createdAt: new Date().toISOString()
    };
    db.signatures.push(newSig);
    saveDb(db);
    return newSig;
  },

  finalizeDocument: async (docId: string, userId: string): Promise<Document> => {
    const db = getDb();
    const docIndex = db.documents.findIndex((d: any) => d.id === docId);
    if (docIndex !== -1) {
      db.documents[docIndex].status = DocStatus.SIGNED;
      db.documents[docIndex].lastModified = new Date().toISOString();
      
      db.auditLogs.push({
        id: Math.random().toString(36).substr(2, 9),
        docId: docId,
        action: 'Document Finalized/Signed',
        userId: userId,
        userName: 'Current User',
        ip: '127.0.0.1',
        timestamp: new Date().toISOString()
      });
    }
    saveDb(db);
    return db.documents[docIndex];
  },

  // --- AUDIT ---
  getAuditLogs: async (docId: string): Promise<AuditLog[]> => {
    const db = getDb();
    return db.auditLogs.filter((log: any) => log.docId === docId);
  }
};
