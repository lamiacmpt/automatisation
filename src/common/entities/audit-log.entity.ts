import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { AuditAction } from '../enums/role.enum';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: AuditAction })
  action: AuditAction;

  @Column()
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'varchar', nullable: true })
  entityType: string; // 'User', 'Client', 'Invoice', 'Payment'

  @Column({ type: 'int', nullable: true })
  entityId: number;

  @Column({ type: 'text', nullable: true })
  details: string; // JSON string with additional details

  @Column({ type: 'varchar', nullable: true })
  ipAddress: string;

  @Column({ type: 'varchar', nullable: true })
  userAgent: string;

  @CreateDateColumn()
  createdAt: Date;

  // Helper method to create audit log
  static createLog(
    userId: number,
    action: AuditAction,
    entityType?: string,
    entityId?: number,
    details?: any,
    ipAddress?: string,
    userAgent?: string,
  ): Partial<AuditLog> {
    return {
      userId,
      action,
      entityType,
      entityId,
      details: details ? JSON.stringify(details) : null,
      ipAddress,
      userAgent,
    };
  }
}
