import { createHash, randomBytes } from 'node:crypto';
export function newShareToken(){return randomBytes(32).toString('base64url');}
export function hashShareToken(token:string){return createHash('sha256').update(token).digest('hex');}
