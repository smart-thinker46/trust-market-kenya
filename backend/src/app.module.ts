import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health.controller';
import { BusinessModule } from './business/business.module';
import { CatalogModule } from './catalog/catalog.module';
import { OrdersModule } from './orders/orders.module';
import { FinanceModule } from './finance/finance.module';
import { DeliveryModule } from './delivery/delivery.module';
import { DisputesModule } from './disputes/disputes.module';
import { IdentityModule } from './identity/identity.module';
import { TrustModule } from './trust/trust.module';
import { ReviewsModule } from './reviews/reviews.module';

@Module({ imports: [DatabaseModule, IdentityModule, BusinessModule, CatalogModule, OrdersModule, FinanceModule, DeliveryModule, DisputesModule, TrustModule, ReviewsModule], controllers: [HealthController] })
export class AppModule {}
