import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { BadRequestException, Injectable, UnauthorizedException, HttpException, HttpStatus } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RequestOtpDto, VerifyOtpDto } from './identity.dto';

const hash = (value: string) => createHash('sha256').update(value).digest('hex');
@Injectable()
export class IdentityService {
  constructor(private readonly db: DatabaseService) {}
  async requestOtp(dto: RequestOtpDto) {
    const recent = await this.db.query<{ count: string }>("SELECT count(*) FROM iam.otp_challenges WHERE phone_e164 = $1 AND created_at > now() - interval '15 minutes'", [dto.phoneE164]);
    if (Number(recent.rows[0]?.count ?? 0) >= 5) throw new HttpException('Too many verification attempts', HttpStatus.TOO_MANY_REQUESTS);
    const code = String(randomInt(100000, 1000000));
    const result = await this.db.query<{ id: string; expires_at: string }>("INSERT INTO iam.otp_challenges (phone_e164, purpose, code_hash, expires_at) VALUES ($1, $2, $3, now() + interval '10 minutes') RETURNING id, expires_at", [dto.phoneE164, dto.purpose, hash(code)]);
    const challenge = result.rows[0];
    return { data: { challengeId: challenge?.id, expiresAt: challenge?.expires_at, ...(process.env.NODE_ENV === 'production' ? {} : { developmentCode: code }) } };
  }
  async verifyOtp(dto: VerifyOtpDto) { return this.db.transaction(async (client) => {
    const result = await client.query<{ id: string; phone_e164: string; code_hash: string; expires_at: string; attempts: number; consumed_at: string | null }>('SELECT id, phone_e164, code_hash, expires_at, attempts, consumed_at FROM iam.otp_challenges WHERE id = $1 FOR UPDATE', [dto.challengeId]);
    const challenge = result.rows[0];
    if (!challenge || challenge.consumed_at || new Date(challenge.expires_at) <= new Date() || challenge.attempts >= 5) throw new UnauthorizedException('Verification code is invalid or expired');
    const expected = Buffer.from(challenge.code_hash, 'hex'); const actual = Buffer.from(hash(dto.code), 'hex');
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) { await client.query('UPDATE iam.otp_challenges SET attempts = attempts + 1 WHERE id = $1', [challenge.id]); throw new UnauthorizedException('Verification code is invalid'); }
    await client.query('UPDATE iam.otp_challenges SET consumed_at = now() WHERE id = $1', [challenge.id]);
    const user = await client.query<{ id: string; phone_e164: string }>(`INSERT INTO iam.users (phone_e164, status, phone_verified_at) VALUES ($1, 'active', now())
      ON CONFLICT (phone_e164) DO UPDATE SET phone_verified_at = COALESCE(iam.users.phone_verified_at, now()), updated_at = now() RETURNING id, phone_e164`, [challenge.phone_e164]);
    const token = randomBytes(32).toString('base64url');
    await client.query("INSERT INTO iam.user_sessions (user_id, token_hash, expires_at) VALUES ($1, $2, now() + interval '30 days')", [user.rows[0]?.id, hash(token)]);
    return { data: { accessToken: token, user: user.rows[0] } };
  }); }
  async getSessionUser(token: string) {
    const result = await this.db.query<{ id: string; phone_e164: string; phone_verified_at: string | null }>(`SELECT u.id, u.phone_e164, u.phone_verified_at FROM iam.user_sessions s JOIN iam.users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.revoked_at IS NULL AND s.expires_at > now()`, [hash(token)]);
    const user = result.rows[0]; if (!user) throw new UnauthorizedException('Session is invalid or expired');
    return { data: { user } };
  }
  async requireUser(authorization?: string) {
    const token = authorization?.match(/^Bearer (.+)$/i)?.[1];
    if (!token) throw new UnauthorizedException('Bearer token is required');
    const result = await this.db.query<{ id: string }>(`SELECT u.id FROM iam.user_sessions s JOIN iam.users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.revoked_at IS NULL AND s.expires_at > now() AND u.status = 'active'`, [hash(token)]);
    const user = result.rows[0];
    if (!user) throw new UnauthorizedException('Session is invalid or expired');
    await this.db.query('UPDATE iam.user_sessions SET last_seen_at = now() WHERE token_hash = $1', [hash(token)]);
    return user.id;
  }
}
