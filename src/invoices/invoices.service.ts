import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from './entities/invoice.entity';
import { InvoiceLine } from './entities/invoice-line.entity';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { InvoiceStatus } from '../common/enums/invoice-status.enum';
import { ClientsService } from '../clients/clients.service';

@Injectable()
export class InvoicesService {
  constructor(
    @InjectRepository(Invoice)
    private invoicesRepository: Repository<Invoice>,
    @InjectRepository(InvoiceLine)
    private invoiceLinesRepository: Repository<InvoiceLine>,
    private clientsService: ClientsService,
  ) {}

  async generateInvoiceNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `FA-${year}-`;

    const invoices = await this.invoicesRepository
      .createQueryBuilder('invoice')
      .where('invoice.invoiceNumber LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('invoice.invoiceNumber', 'DESC')
      .getMany();

    let nextNumber = 1;
    if (invoices.length > 0) {
      const lastNumber = parseInt(invoices[0].invoiceNumber.split('-')[2]);
      nextNumber = lastNumber + 1;
    }

    return `${prefix}${nextNumber.toString().padStart(4, '0')}`;
  }

  async calculateTotals(
    lines: InvoiceLine[],
  ): Promise<{ totalHT: number; totalVAT: number; totalTTC: number }> {
    let totalHT = 0;
    let totalVAT = 0;

    for (const line of lines) {
      const lineHT = line.quantity * line.unitPrice;
      const lineVAT = lineHT * (line.vatRate / 100);
      totalHT += lineHT;
      totalVAT += lineVAT;
    }

    const totalTTC = totalHT + totalVAT;

    return { totalHT, totalVAT, totalTTC };
  }

  async create(createInvoiceDto: CreateInvoiceDto): Promise<Invoice> {
    await this.clientsService.findOne(createInvoiceDto.clientId);

    const invoiceNumber = await this.generateInvoiceNumber();

    const invoice = this.invoicesRepository.create({
      invoiceNumber,
      issueDate: new Date(createInvoiceDto.issueDate),
      dueDate: createInvoiceDto.dueDate
        ? new Date(createInvoiceDto.dueDate)
        : null,
      clientId: createInvoiceDto.clientId,
      status: createInvoiceDto.status || InvoiceStatus.DRAFT,
    });

    const savedInvoice = await this.invoicesRepository.save(invoice);

    const lines = createInvoiceDto.lines.map((lineDto) =>
      this.invoiceLinesRepository.create({
        ...lineDto,
        vatRate: lineDto.vatRate || 20,
        invoiceId: savedInvoice.id,
      }),
    );

    const savedLines = await this.invoiceLinesRepository.save(lines);
    savedInvoice.lines = savedLines;

    const totals = await this.calculateTotals(savedLines);
    Object.assign(savedInvoice, totals);

    return this.invoicesRepository.save(savedInvoice);
  }

  async findAll(): Promise<Invoice[]> {
    return this.invoicesRepository.find({
      relations: ['client', 'lines'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Invoice> {
    const invoice = await this.invoicesRepository.findOne({
      where: { id },
      relations: ['client', 'lines'],
    });

    if (!invoice) {
      throw new NotFoundException(`Facture avec l'ID ${id} non trouvée`);
    }

    return invoice;
  }

  async findByStatus(status: InvoiceStatus): Promise<Invoice[]> {
    return this.invoicesRepository.find({
      where: { status },
      relations: ['client', 'lines'],
      order: { createdAt: 'DESC' },
    });
  }

  async update(
    id: number,
    updateInvoiceDto: UpdateInvoiceDto,
  ): Promise<Invoice> {
    const invoice = await this.findOne(id);

    if (
      invoice.status === InvoiceStatus.PAID &&
      updateInvoiceDto.status !== InvoiceStatus.PAID
    ) {
      throw new BadRequestException('Impossible de modifier une facture payée');
    }

    if (updateInvoiceDto.issueDate) {
      invoice.issueDate = new Date(updateInvoiceDto.issueDate);
    }
    if (updateInvoiceDto.dueDate) {
      invoice.dueDate = new Date(updateInvoiceDto.dueDate);
    }
    if (updateInvoiceDto.status) {
      invoice.status = updateInvoiceDto.status;
    }

    return this.invoicesRepository.save(invoice);
  }

  async remove(id: number): Promise<void> {
    const invoice = await this.findOne(id);

    if (invoice.status === InvoiceStatus.PAID) {
      throw new BadRequestException(
        'Impossible de supprimer une facture payée',
      );
    }

    await this.invoicesRepository.remove(invoice);
  }

  async findOverdueInvoices(): Promise<Invoice[]> {
    const now = new Date();
    return this.invoicesRepository.find({
      where: { status: InvoiceStatus.SENT },
      relations: ['client', 'lines'],
      order: { dueDate: 'ASC' },
    });
  }

  async findInvoicesNeedingReminder(daysOverdue: number = 30): Promise<Invoice[]> {
    const now = new Date();
    const targetDate = new Date(now);
    targetDate.setDate(targetDate.getDate() - daysOverdue);

    const invoices = await this.invoicesRepository.find({
      where: { status: InvoiceStatus.SENT },
      relations: ['client', 'lines'],
      order: { dueDate: 'ASC' },
    });

    return invoices.filter((invoice) => {
      if (!invoice.dueDate || invoice.status === InvoiceStatus.PAID) {
        return false;
      }
      const dueDate = new Date(invoice.dueDate);
      const daysPastDue = Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
      return daysPastDue >= daysOverdue;
    });
  }
}
