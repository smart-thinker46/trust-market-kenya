import { UnauthorizedException } from '@nestjs/common';

export function developmentActor(header?: string) {
  if (!header || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(header)) {
    throw new UnauthorizedException('A development user id is required');
  }
  return header;
}
