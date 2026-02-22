
export enum DocStatus {
  PENDING = 'PENDING',
  SIGNED = 'SIGNED',
  REJECTED = 'REJECTED',
  DRAFT = 'DRAFT'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export interface Signature {
  id: string;
  docId: string;
  userId: string;
  x: number;
  y: number;
  page: number;
  status: DocStatus;
  createdAt: string;
}

export interface Document {
  id: string;
  title: string;
  fileName: string;
  status: DocStatus;
  ownerId: string;
  createdAt: string;
  lastModified: string;
}

export interface AuditLog {
  id: string;
  docId: string;
  action: string;
  userId: string;
  userName: string;
  ip: string;
  timestamp: string;
}
