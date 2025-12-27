import {
  IsNumber,
  IsDateString,
  IsString,
  IsInt,
  IsOptional,
  Min,
} from 'class-validator';

export class CreatePaymentDto {
  @IsNumber()
  @Min(0)
  amount: number;

  @IsDateString()
  paymentDate: string;

  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsInt()
  invoiceId: number;
}
