import { ForbiddenException } from '@nestjs/common';

export function requireDevelopmentStaffRole(role: string | undefined, expected: string) {
  if (process.env.NODE_ENV === 'production' || role !== expected) throw new ForbiddenException('A permitted staff role is required');
}
