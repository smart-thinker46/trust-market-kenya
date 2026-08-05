import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { SaveBusinessDraftDto } from './business.dto';

type BusinessRow = { id: string; trading_name: string; category: string; approximate_area: string; status: string; current_trust_level: number; version: number; updated_at: string };

@Injectable()
export class BusinessService {
  constructor(private readonly db: DatabaseService) {}
  async getMine(actorId: string) {
    const result = await this.db.query('SELECT id, trading_name, category, approximate_area, status, current_trust_level, trust_score, version, updated_at FROM business.businesses WHERE primary_owner_user_id = $1 ORDER BY updated_at DESC', [actorId]);
    return { data: result.rows };
  }
  async saveDraft(actorId: string, dto: SaveBusinessDraftDto) {
    return this.db.transaction(async (client) => {
      await this.ensureDevUser(client, actorId);
      const existing = await client.query<{ id: string }>("SELECT id FROM business.businesses WHERE primary_owner_user_id = $1 AND status = 'draft' ORDER BY updated_at DESC LIMIT 1 FOR UPDATE", [actorId]);
      const business = existing.rows[0]
        ? await client.query<BusinessRow>(`UPDATE business.businesses SET trading_name = $2, category = $3, approximate_area = $4,
            identity_consent_at = CASE WHEN $5 THEN COALESCE(identity_consent_at, now()) ELSE identity_consent_at END,
            location_consent_at = CASE WHEN $6 THEN COALESCE(location_consent_at, now()) ELSE location_consent_at END, version = version + 1
            WHERE id = $1 RETURNING id, trading_name, category, approximate_area, status, current_trust_level, version, updated_at`, [existing.rows[0].id, dto.tradingName.trim(), dto.category.trim(), dto.approximateArea.trim(), dto.identityConsent, dto.locationConsent])
        : await client.query<BusinessRow>(`INSERT INTO business.businesses (primary_owner_user_id, trading_name, category, approximate_area, identity_consent_at, location_consent_at, current_trust_level)
            VALUES ($1, $2, $3, $4, CASE WHEN $5 THEN now() END, CASE WHEN $6 THEN now() END, 2)
            RETURNING id, trading_name, category, approximate_area, status, current_trust_level, version, updated_at`, [actorId, dto.tradingName.trim(), dto.category.trim(), dto.approximateArea.trim(), dto.identityConsent, dto.locationConsent]);
      const saved = business.rows[0];
      if (!saved) throw new NotFoundException('Unable to save business draft');
      await this.audit(client, actorId, 'business.draft-saved', 'business', saved.id, { level: 2 });
      return { data: saved };
    });
  }
  async submitLevelTwo(actorId: string, businessId: string) {
    return this.db.transaction(async (client) => {
      const owner = await client.query<{ id: string; identity_consent_at: string | null; location_consent_at: string | null }>('SELECT id, identity_consent_at, location_consent_at FROM business.businesses WHERE id = $1 AND primary_owner_user_id = $2 FOR UPDATE', [businessId, actorId]);
      const business = owner.rows[0];
      if (!business) throw new ForbiddenException('You cannot submit this business');
      if (!business.identity_consent_at || !business.location_consent_at) throw new ForbiddenException('Required verification consent is missing');
      const application = await client.query<{ id: string; status: string }>(`INSERT INTO business.verification_applications (business_id, level, status, submitted_at)
        VALUES ($1, 2, 'submitted', now()) RETURNING id, status`, [business.id]);
      const result = application.rows[0];
      if (!result) throw new NotFoundException('Unable to create verification application');
      await client.query("UPDATE business.businesses SET status = 'pending_review', version = version + 1 WHERE id = $1", [business.id]);
      await this.audit(client, actorId, 'verification.request-submitted', 'business', business.id, { applicationId: result.id, level: 2 });
      return { data: { applicationId: result.id, status: result.status, businessId: business.id } };
    });
  }
  async approveLevelThree(actorId: string, applicationId: string) {
    return this.db.transaction(async (client) => {
      await this.ensureDevUser(client, actorId);
      const application = await client.query<{ business_id: string; status: string }>('SELECT business_id, status FROM business.verification_applications WHERE id = $1 FOR UPDATE', [applicationId]);
      const found = application.rows[0];
      if (!found) throw new NotFoundException('Verification application not found');
      if (found.status !== 'submitted' && found.status !== 'under_review') throw new ForbiddenException('Application cannot be approved from its current state');
      await client.query("UPDATE business.verification_applications SET status = 'approved', decision_at = now(), decision_reason_code = 'development_approval' WHERE id = $1", [applicationId]);
      await client.query("UPDATE business.businesses SET status = 'approved', current_trust_level = 3, verified_at = now(), version = version + 1 WHERE id = $1", [found.business_id]);
      await this.audit(client, actorId, 'verification.approved', 'business', found.business_id, { applicationId, level: 3 });
      await this.audit(client, actorId, 'seller.level-changed', 'business', found.business_id, { level: 3, source: 'verification_approval' });
      return { data: { businessId: found.business_id, currentTrustLevel: 3, status: 'approved' } };
    });
  }
  private async ensureDevUser(client: PoolClient, actorId: string) {
    await client.query(`INSERT INTO iam.users (id, email, status, phone_verified_at, email_verified_at)
      VALUES ($1, concat($1::text, '@dev.local'), 'active', now(), now()) ON CONFLICT (id) DO NOTHING`, [actorId]);
  }
  private async audit(client: PoolClient, actorId: string, eventType: string, aggregateType: string, aggregateId: string, payload: Record<string, unknown>) {
    await client.query('INSERT INTO audit.audit_events (actor_user_id, event_type, aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3, $4, $5)', [actorId, eventType, aggregateType, aggregateId, payload]);
    await client.query('INSERT INTO audit.outbox_events (event_type, aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3, $4)', [eventType, aggregateType, aggregateId, payload]);
  }
}
