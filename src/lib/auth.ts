import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

const JWT_SECRET = process.env.JWT_SECRET || 'educational-platform-super-secret-key-2026';

export interface AdminUserPayload {
  id: string;
  username: string;
  role: 'ADMIN';
}

export interface StudentUserPayload {
  id: string;
  username: string;
  email: string;
  role: 'STUDENT';
}

export function generateAdminToken(payload: AdminUserPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function generateStudentToken(payload: StudentUserPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '30d' });
}

export function verifyAdminToken(token: string): AdminUserPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    if (decoded && decoded.role === 'ADMIN') {
      return decoded as AdminUserPayload;
    }
    return null;
  } catch {
    return null;
  }
}

export function verifyStudentToken(token: string): StudentUserPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    if (decoded && (decoded.role === 'STUDENT' || decoded.id)) {
      return decoded as StudentUserPayload;
    }
    return null;
  } catch {
    return null;
  }
}

export interface AuthRequest extends Request {
  admin?: AdminUserPayload;
  student?: StudentUserPayload;
}

export function requireAdminMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.admin_token || req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: 'غير مصرح بالوصول. يرجى تسجيل الدخول أولاً كـ Admin.' });
  }

  const payload = verifyAdminToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'جلسة عمل غير صالحة أو منتهية الصلاحية.' });
  }

  req.admin = payload;
  next();
}

export function optionalStudentMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.student_token || req.headers.authorization?.replace('Bearer ', '');
  if (token) {
    const payload = verifyStudentToken(token);
    if (payload) {
      req.student = payload;
    }
  }
  next();
}

export function requireStudentMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.student_token || req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: 'يرجى تسجيل الدخول بحساب طالب لمتابعة هذا الإجراء.' });
  }

  const payload = verifyStudentToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'جلسة حساب الطالب غير صالحة.' });
  }

  req.student = payload;
  next();
}
