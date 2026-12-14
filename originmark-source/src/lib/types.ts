export type RecordStatus = 'Verified' | 'Pending' | 'Revoked';
export type ChainStatus = 'Intact' | 'Review' | 'Pending';

export interface RecordEvent {
  at: string;
  kind: 'register' | 'issue' | 'verify' | 'update' | 'renew';
  label: string;
}

export interface RegistryRecord {
  id: string;
  registryType: string;
  status: RecordStatus;
  chainStatus: ChainStatus;
  title: string;
  subtitle: string;
  author: string;
  copyrightHolder: string;
  creator: string;
  representative: string;
  license: string;
  scope: string;
  jurisdiction: string;
  registeredAt: string;
  issuedAt: string;
  expiresAt: string;
  version: string;
  image: string;
  thumbnail: string;
  fingerprintShort: string;
  hashAlgorithm: 'SHA-256';
  hash: string;
  signature: string;
  description: string;
  notes: string[];
  sourceFileName?: string;
  fileSize?: number;
  imageWidth?: number;
  imageHeight?: number;
  uploadedAt?: string;
  package?: string;
  tags?: string[];
  events: RecordEvent[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'editor';
  createdAt: string;
  password?: string;
}

export interface Session {
  userId: string;
  name: string;
  role: 'admin' | 'editor';
  at: string;
}

export interface SearchHit {
  record: RegistryRecord;
  matchedOn: 'registration' | 'fingerprint' | 'hash' | 'title';
  query: string;
}
