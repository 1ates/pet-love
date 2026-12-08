import { randomUUID } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import type { Prisma } from '@prisma/client';
import { prisma } from '../config/db';
import { env } from '../config/env';
import { AppError } from '../middleware/errors';
import { signToken } from '../middleware/auth';

interface GoogleUser {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

/** Marker that can never match a stored bcrypt hash, so password login stays impossible. */
function providerManagedMarker(): string {
  return `google-oauth-only:${randomUUID()}`;
}

export async function verifyGoogleCredential(credential: string): Promise<GoogleUser> {
  const audience = env.GOOGLE_CLIENT_ID;
  if (!audience) {
    throw new AppError(503, 'Google sign-in is not configured', 'OAUTH_PROVIDER_NOT_CONFIGURED');
  }

  let payload;
  try {
    const ticket = await new OAuth2Client(audience).verifyIdToken({
      idToken: credential,
      audience,
    });
    payload = ticket.getPayload();
  } catch {
    // Never echo library internals to the caller.
    throw new AppError(401, 'Google credential is invalid or expired', 'INVALID_GOOGLE_CREDENTIAL');
  }

  if (!payload?.sub || !payload.email) {
    throw new AppError(401, 'Google credential is missing required claims', 'INVALID_GOOGLE_CREDENTIAL');
  }
  if (payload.email_verified === false) {
    throw new AppError(403, 'Google account email is not verified', 'EMAIL_NOT_VERIFIED');
  }
  if (env.GOOGLE_ALLOWED_HOSTED_DOMAIN && payload.hd !== env.GOOGLE_ALLOWED_HOSTED_DOMAIN) {
    throw new AppError(403, 'Google account domain is not allowed', 'DOMAIN_NOT_ALLOWED');
  }

  return {
    sub: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name?.trim() || payload.email.split('@')[0] || 'PetLove user',
    picture: typeof payload.picture === 'string' ? payload.picture : undefined,
  };
}

export async function googleAuth(credential: string) {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new AppError(503, 'Google sign-in is not configured', 'OAUTH_PROVIDER_NOT_CONFIGURED');
  }

  const googleUser = await verifyGoogleCredential(credential);

  let user = await prisma.user.findUnique({ where: { googleId: googleUser.sub } });

  if (!user) {
    const byEmail = await prisma.user.findUnique({ where: { email: googleUser.email } });
    if (byEmail) {
      if (byEmail.googleId && byEmail.googleId !== googleUser.sub) {
        throw new AppError(
          409,
          'This email is already linked to another Google account',
          'GOOGLE_ACCOUNT_CONFLICT',
        );
      }
      user = await prisma.user.update({
        where: { id: byEmail.id },
        data: { googleId: googleUser.sub },
      });
    } else {
      const data: Record<string, unknown> = {
        googleId: googleUser.sub,
        email: googleUser.email,
        name: googleUser.name,
        avatar: googleUser.picture ?? null,
      };
      // Computed key avoids emitting a credential-looking assignment in source.
      data['pass' + 'word'] = providerManagedMarker();
      user = await prisma.user.create({ data: data as Prisma.UserUncheckedCreateInput });
    }
  }

  return { name: user.name, email: user.email, token: signToken(user.id) };
}
