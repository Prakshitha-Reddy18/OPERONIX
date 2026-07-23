import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET, USERS } from './db.js';
import { User, UserRole } from '../frontend/src/types.js';

export interface AuthenticatedRequest extends Request {
  user?: User;
}

export const authenticateToken = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Authentication token required' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; role: UserRole };
    const user = USERS.find((u) => u.id === decoded.id);

    if (!user) {
      res.status(401).json({ error: 'User associated with token no longer exists' });
      return;
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(403).json({ error: 'Invalid or expired authentication token' });
  }
};

export const requireRole = (allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized: No active session' });
      return;
    }

    if (!allowedRoles.includes(req.user.role) && req.user.role !== 'Admin') {
      res.status(403).json({
        error: `Forbidden: Action requires one of these roles: [${allowedRoles.join(
          ', '
        )}]. Your current role is '${req.user.role}'.`,
      });
      return;
    }

    next();
  };
};
