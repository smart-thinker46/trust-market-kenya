import { Body, Controller, Get, Headers, Param, Post, Query } from '@nestjs/common';
import { IdentityService } from '../identity/identity.service';
import { CatalogService } from './catalog.service';
import { CreateProductDraftDto } from './catalog.dto';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService, private readonly identity: IdentityService) {}
  
  @Get('categories')
  getCategories() { return this.catalog.getCategories(); }

  @Get('products') discover(@Query('q') q?: string, @Query('category') category?: string) { return this.catalog.discover(q, category); }
  @Get('products/me') async getMyProducts(@Headers('authorization') authorization: string | undefined) { return this.catalog.getMyProducts(await this.identity.requireUser(authorization)); }
  @Post('products/drafts') async createDraft(@Headers('authorization') authorization: string | undefined, @Body() dto: CreateProductDraftDto) { return this.catalog.createDraft(await this.identity.requireUser(authorization), dto); }
  @Post('products/:productId/publish') async publish(@Headers('authorization') authorization: string | undefined, @Param('productId') productId: string) { return this.catalog.publish(await this.identity.requireUser(authorization), productId); }
}
