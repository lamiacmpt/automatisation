import { Controller, Get, Query, UseGuards, ParseIntPipe } from '@nestjs/common';
import { AuditService } from '../services/audit.service';
import { SimpleAuthGuard } from '../guards/simple-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { Role } from '../enums/role.enum';

@Controller('audit')
@UseGuards(SimpleAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('recent')
  getRecentActivity(@Query('limit', ParseIntPipe) limit?: number) {
    return this.auditService.getRecentActivity(limit);
  }

  @Get('user/:userId')
  getUserActivity(
    @Query('userId', ParseIntPipe) userId: number,
    @Query('limit', ParseIntPipe) limit?: number,
  ) {
    return this.auditService.getUserActivity(userId, limit);
  }

  @Get('action/:action')
  getActivityByAction(
    @Query('action') action: string,
    @Query('limit', ParseIntPipe) limit?: number,
  ) {
    return this.auditService.getActivityByAction(action as any, limit);
  }

  @Get('entity/:entityType/:entityId')
  getActivityByEntity(
    @Query('entityType') entityType: string,
    @Query('entityId', ParseIntPipe) entityId: number,
  ) {
    return this.auditService.getActivityByEntity(entityType, entityId);
  }
}
