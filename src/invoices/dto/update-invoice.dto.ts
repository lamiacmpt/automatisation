import { IsDateString, IsOptional, IsEnum } from 'class-validator';
import { InvoiceStatus } from '../../common/enums/invoice-status.enum';

export class UpdateInvoiceDto {
  @IsOptional()
  @IsDateString()
  issueDate?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsEnum(InvoiceStatus)
  status?: InvoiceStatus;
}
