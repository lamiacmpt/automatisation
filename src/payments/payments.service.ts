import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from './entities/payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { InvoicesService } from '../invoices/invoices.service';
import { InvoiceStatus } from '../common/enums/invoice-status.enum';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentsRepository: Repository<Payment>,
    private invoicesService: InvoicesService,
  ) {}

  async create(createPaymentDto: CreatePaymentDto): Promise<Payment> {
    const invoice = await this.invoicesService.findOne(
      createPaymentDto.invoiceId,
    );

    const existingPayments = await this.paymentsRepository.find({
      where: { invoiceId: invoice.id },
    });

    const totalPaid = existingPayments.reduce(
      (sum, p) => sum + Number(p.amount),
      0,
    );
    const remainingAmount = Number(invoice.totalTTC) - totalPaid;

    if (createPaymentDto.amount > remainingAmount) {
      throw new BadRequestException(
        `Le montant du paiement (${createPaymentDto.amount}€) dépasse le montant restant (${remainingAmount}€)`,
      );
    }

    const payment = this.paymentsRepository.create({
      ...createPaymentDto,
      paymentDate: new Date(createPaymentDto.paymentDate),
    });

    const savedPayment = await this.paymentsRepository.save(payment);

    const newTotalPaid = totalPaid + Number(createPaymentDto.amount);
    if (newTotalPaid >= Number(invoice.totalTTC)) {
      await this.invoicesService.update(invoice.id, {
        status: InvoiceStatus.PAID,
      });
    } else if (invoice.status === InvoiceStatus.DRAFT) {
      await this.invoicesService.update(invoice.id, {
        status: InvoiceStatus.SENT,
      });
    }

    return savedPayment;
  }

  async findAll(): Promise<Payment[]> {
    return this.paymentsRepository.find({
      relations: ['invoice', 'invoice.client'],
      order: { paymentDate: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Payment> {
    const payment = await this.paymentsRepository.findOne({
      where: { id },
      relations: ['invoice', 'invoice.client'],
    });

    if (!payment) {
      throw new NotFoundException(`Paiement avec l'ID ${id} non trouvé`);
    }

    return payment;
  }

  async findByInvoice(invoiceId: number): Promise<Payment[]> {
    return this.paymentsRepository.find({
      where: { invoiceId },
      order: { paymentDate: 'DESC' },
    });
  }
}
