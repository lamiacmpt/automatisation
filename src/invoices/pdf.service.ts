import { Injectable } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import * as handlebars from 'handlebars';
import { Invoice } from './entities/invoice.entity';

@Injectable()
export class PdfService {
  private readonly invoiceTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: Arial, sans-serif;
      margin: 40px;
      color: #333;
    }
    .header {
      border-bottom: 2px solid #333;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .company-info {
      float: right;
      text-align: right;
    }
    .invoice-info {
      margin-top: 30px;
    }
    .client-info {
      margin: 30px 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
    }
    th, td {
      border: 1px solid #ddd;
      padding: 12px;
      text-align: left;
    }
    th {
      background-color: #f2f2f2;
      font-weight: bold;
    }
    .text-right {
      text-align: right;
    }
    .totals {
      margin-top: 20px;
      float: right;
      width: 300px;
    }
    .totals table {
      width: 100%;
    }
    .footer {
      margin-top: 50px;
      padding-top: 20px;
      border-top: 1px solid #ddd;
      font-size: 12px;
      color: #666;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>FACTURE</h1>
    <div class="company-info">
      <strong>Consulting Pro</strong><br>
      SIRET: 123 456 789 00012<br>
      TVA: FR12 345678901<br>
      Adresse: 123 Rue Example, 75001 Paris<br>
      Email: contact@consultingpro.fr
    </div>
  </div>

  <div class="invoice-info">
    <strong>Numéro de facture:</strong> {{invoiceNumber}}<br>
    <strong>Date d'émission:</strong> {{issueDate}}<br>
    {{#if dueDate}}
    <strong>Date d'échéance:</strong> {{dueDate}}<br>
    {{/if}}
    <strong>Statut:</strong> {{status}}
  </div>

  <div class="client-info">
    <h3>Client:</h3>
    <strong>{{client.name}}</strong><br>
    {{#if client.siret}}SIRET: {{client.siret}}<br>{{/if}}
    {{#if client.address}}{{client.address}}<br>{{/if}}
    {{#if client.email}}{{client.email}}<br>{{/if}}
    {{#if client.phone}}{{client.phone}}{{/if}}
  </div>

  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th>Quantité</th>
        <th>Prix unitaire</th>
        <th>TVA</th>
        <th>Total HT</th>
      </tr>
    </thead>
    <tbody>
      {{#each lines}}
      <tr>
        <td>{{description}}</td>
        <td>{{quantity}}</td>
        <td>{{unitPrice}} €</td>
        <td>{{vatRate}}%</td>
        <td>{{multiply quantity unitPrice}} €</td>
      </tr>
      {{/each}}
    </tbody>
  </table>

  <div class="totals">
    <table>
      <tr>
        <td><strong>Total HT:</strong></td>
        <td class="text-right">{{totalHT}} €</td>
      </tr>
      <tr>
        <td><strong>TVA:</strong></td>
        <td class="text-right">{{totalVAT}} €</td>
      </tr>
      <tr>
        <td><strong>Total TTC:</strong></td>
        <td class="text-right"><strong>{{totalTTC}} €</strong></td>
      </tr>
    </table>
  </div>

  <div class="footer">
    <p><strong>Mentions légales:</strong></p>
    <p>En cas de retard de paiement, des pénalités de 3 fois le taux d'intérêt légal seront appliquées.</p>
    <p>Une indemnité forfaitaire pour frais de recouvrement de 40€ sera due en cas de retard de paiement.</p>
  </div>
</body>
</html>
  `;

  async generatePdf(invoice: Invoice): Promise<Buffer> {
    handlebars.registerHelper('multiply', (a, b) => (a * b).toFixed(2));

    const template = handlebars.compile(this.invoiceTemplate);

    const html = template({
      invoiceNumber: invoice.invoiceNumber,
      issueDate: invoice.issueDate.toLocaleDateString('fr-FR'),
      dueDate: invoice.dueDate
        ? invoice.dueDate.toLocaleDateString('fr-FR')
        : null,
      status: invoice.status,
      client: invoice.client,
      lines: invoice.lines.map((line) => ({
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice.toFixed(2),
        vatRate: line.vatRate,
      })),
      totalHT: invoice.totalHT.toFixed(2),
      totalVAT: invoice.totalVAT.toFixed(2),
      totalTTC: invoice.totalTTC.toFixed(2),
    });

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });
      const pdf = await page.pdf({
        format: 'A4',
        margin: { top: '20mm', right: '20mm', bottom: '20mm', left: '20mm' },
      });
      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  }
}
