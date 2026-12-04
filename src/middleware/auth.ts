import type { NextFunction, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import {
  auditLogs,
  privacyPreferences,
  profiles,
  users,
} from '../db/schema.ts';

export type DbUser = typeof users.$inferSelect;

export interface AuthRequest extends Request {
  firebaseUser?: DecodedIdToken;
  dbUser?: DbUser;
}

const DEFAULT_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || 'bekkamabhinav2005@gmail.com'
).toLowerCase();

export async function syncFirebaseUserToDb(decoded: DecodedIdToken): Promise<DbUser> {
  const email = (decoded.email || '').toLowerCase();
  const displayName = decoded.name || email.split('@')[0] || 'VYORA Explorer';
  const photoUrl = decoded.picture || null;
  const isOwnerAdmin = Boolean(email && email === DEFAULT_ADMIN_EMAIL);

  const existing = await db
    .select()
    .from(users)
    .where(eq(users.uid, decoded.uid))
    .limit(1);

  if (existing.length > 0) {
    const current = existing[0];
    const nextRole = isOwnerAdmin ? 'admin' : current.role;
    const [updated] = await db
      .update(users)
      .set({
        email: email || current.email,
        displayName: current.displayName || displayName,
        photoUrl: photoUrl ?? current.photoUrl,
        role: nextRole,
        updatedAt: new Date(),
      })
      .where(eq(users.id, current.id))
      .returning();
    return updated;
  }

  const [created] = await db
    .insert(users)
    .values({
      uid: decoded.uid,
      email: email || `${decoded.uid}@users.vyora.local`,
      displayName,
      photoUrl,
      role: isOwnerAdmin ? 'admin' : 'member',
      onboardingCompleted: false,
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: {
        email: email || `${decoded.uid}@users.vyora.local`,
        updatedAt: new Date(),
      },
    })
    .returning();

  await db
    .insert(profiles)
    .values({
      userId: created.id,
      headline: 'Building evidence-backed capabilities on VYORA',
      learningPattern: 'Project-based',
    })
    .onConflictDoNothing({ target: profiles.userId });

  await db
    .insert(privacyPreferences)
    .values({
      userId: created.id,
      profileVisibility: 'collaborators',
      showSkillEvidence: true,
      allowMentorRequests: true,
      allowAiInsights: true,
    })
    .onConflictDoNothing({ target: privacyPreferences.userId });

  return created;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Authentication token missing' });
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.firebaseUser = decoded;
    req.dbUser = await syncFirebaseUserToDb(decoded);
    next();
  } catch (error) {
    console.error('Auth verification failed:', error);
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return next();
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.firebaseUser = decoded;
    req.dbUser = await syncFirebaseUserToDb(decoded);
  } catch {
    // Ignore invalid optional token and continue unauthenticated
  }
  next();
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.dbUser) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  if (req.dbUser.role !== 'admin') {
    try {
      await db.insert(auditLogs).values({
        actorUserId: req.dbUser.id,
        actorEmail: req.dbUser.email,
        action: 'UNAUTHORIZED_ADMIN_ACCESS_ATTEMPT',
        resourceType: 'admin_route',
        resourceId: req.path,
        metadataJson: JSON.stringify({ method: req.method }),
      });
    } catch (logErr) {
      console.error('Audit log write error:', logErr);
    }
    return res.status(403).json({ error: 'Administrator privileges required' });
  }
  next();
};
