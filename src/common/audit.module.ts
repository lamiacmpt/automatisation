import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { Settings } from './entities/settings.entity';
import { AuditService } from './services/audit.service';
import { SettingsService } from './services/settings.service';
import { AuditController } from './controllers/audit.controller';
import { SettingsController } from './controllers/settings.controller';
import { AuditInterceptor } from './interceptors/audit.interceptor';
import { SettingsInitProvider } from './providers/settings-init.provider';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog, Settings])],
  controllers: [AuditController, SettingsController],
  providers: [AuditService, SettingsService, AuditInterceptor, SettingsInitProvider],
  exports: [AuditService, SettingsService, AuditInterceptor],
})
export class AuditModule {}
