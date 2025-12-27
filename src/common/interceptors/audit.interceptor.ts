import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditService } from '../services/audit.service';
import { AuditAction } from '../enums/role.enum';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const handler = context.getHandler();
    const controller = context.getClass();

    const user = request.user;
    const method = request.method;
    const url = request.url;

    return next.handle().pipe(
      tap(async (data) => {
        // Only log if user is authenticated
        if (!user || !user.id) return;

        let action: AuditAction | null = null;
        let entityType: string | null = null;
        let entityId: number | null = null;
        let details: any = null;

        // Determine action based on controller and method
        const controllerName = controller.name.replace('Controller', '').toLowerCase();

        if (controllerName === 'auth') {
          if (method === 'POST' && url.includes('/login')) {
            action = AuditAction.LOGIN;
            details = { email: request.body?.email };
          }
        } else if (controllerName === 'users') {
          entityType = 'User';
          if (method === 'POST') {
            action = AuditAction.CREATE_USER;
            if (data && data.id) entityId = data.id;
          } else if (method === 'PATCH') {
            action = AuditAction.UPDATE_USER;
            entityId = parseInt(request.params.id);
          } else if (method === 'DELETE') {
            action = AuditAction.DELETE_USER;
            entityId = parseInt(request.params.id);
          }
        } else if (controllerName === 'clients') {
          entityType = 'Client';
          if (method === 'POST') {
            action = AuditAction.CREATE_CLIENT;
            if (data && data.id) entityId = data.id;
          } else if (method === 'PATCH') {
            action = AuditAction.UPDATE_CLIENT;
            entityId = parseInt(request.params.id);
          } else if (method === 'DELETE') {
            action = AuditAction.DELETE_CLIENT;
            entityId = parseInt(request.params.id);
          }
        } else if (controllerName === 'invoices') {
          entityType = 'Invoice';
          if (method === 'POST') {
            action = AuditAction.CREATE_INVOICE;
            if (data && data.id) entityId = data.id;
          } else if (method === 'PATCH') {
            action = AuditAction.UPDATE_INVOICE;
            entityId = parseInt(request.params.id);
          } else if (method === 'DELETE') {
            action = AuditAction.DELETE_INVOICE;
            entityId = parseInt(request.params.id);
          } else if (method === 'GET' && url.includes('/pdf')) {
            action = AuditAction.EXPORT_PDF;
            entityId = parseInt(request.params.id);
          } else if (method === 'GET' && !url.includes('/unpaid') && !url.includes('/overdue') && !url.includes('/reminders') && request.params.id) {
            action = AuditAction.VIEW_INVOICE;
            entityId = parseInt(request.params.id);
          }
        } else if (controllerName === 'payments') {
          entityType = 'Payment';
          if (method === 'POST') {
            action = AuditAction.CREATE_PAYMENT;
            if (data && data.id) entityId = data.id;
          }
        } else if (controllerName === 'statistics') {
          if (method === 'GET') {
            action = AuditAction.VIEW_STATISTICS;
            details = { endpoint: url };
          }
        }

        // Log the action if determined
        if (action) {
          await this.auditService.log(
            user.id,
            action,
            entityType || undefined,
            entityId || undefined,
            details,
            request.ip,
            request.get('User-Agent'),
          );
        }
      }),
    );
  }
}
