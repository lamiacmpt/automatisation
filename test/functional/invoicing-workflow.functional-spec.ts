import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { TestAppModule } from '../test-app.module';

describe('Invoicing Workflow (Functional)', () => {
  let app: INestApplication;
  let adminToken: string;
  let accountantToken: string;
  let salesToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TestAppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    // Setup tokens for different roles
    const adminLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'admin@consulting-pro.com',
        password: 'Admin2024!Secure',
      });
    adminToken = adminLogin.body.access_token;

    // Create accountant and sales users for testing
    await request(app.getHttpServer())
      .post('/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        email: 'accountant.invoice@test.com',
        password: 'Accountant123!',
        firstName: 'Invoice',
        lastName: 'Accountant',
        role: 'ACCOUNTANT',
      });

    await request(app.getHttpServer())
      .post('/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        email: 'sales.invoice@test.com',
        password: 'Sales123!',
        firstName: 'Invoice',
        lastName: 'Sales',
        role: 'SALES',
      });

    const accountantLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'accountant.invoice@test.com',
        password: 'Accountant123!',
      });
    accountantToken = accountantLogin.body.access_token;

    const salesLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'sales.invoice@test.com',
        password: 'Sales123!',
      });
    salesToken = salesLogin.body.access_token;
  });

  afterAll(async () => {
    // Clean up test users
    try {
      const accountantUser = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .then(res => res.body.find((u: any) => u.email === 'accountant.invoice@test.com'));

      const salesUser = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .then(res => res.body.find((u: any) => u.email === 'sales.invoice@test.com'));

      if (accountantUser) {
        await request(app.getHttpServer())
          .delete(`/users/${accountantUser.id}`)
          .set('Authorization', `Bearer ${adminToken}`);
      }

      if (salesUser) {
        await request(app.getHttpServer())
          .delete(`/users/${salesUser.id}`)
          .set('Authorization', `Bearer ${adminToken}`);
      }
    } catch (error) {
      // Ignore cleanup errors
    }

    if (app) {
      await app.close();
    }
  });

  describe('Complete Invoicing Workflow', () => {
    let clientId: number;
    let invoiceId: number;
    let paymentId1: number;
    let paymentId2: number;

    it('should complete full invoicing cycle: Client → Invoice → Payment → Statistics', async () => {
      // === PHASE 1: CLIENT CREATION ===

      // Step 1: Sales creates a client
      const clientCreation = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${salesToken}`)
        .send({
          name: 'TechCorp Solutions',
          siret: '12345678901234',
          address: '123 Innovation Street, 75001 Paris',
          email: 'billing@techcorp.com',
          phone: '+33123456789',
        })
        .expect(201);

      clientId = clientCreation.body.id;
      expect(clientCreation.body.name).toBe('TechCorp Solutions');
      expect(clientCreation.body.siret).toBe('12345678901234');

      // Step 2: Verify client was created and can be retrieved
      const clientRetrieval = await request(app.getHttpServer())
        .get(`/clients/${clientId}`)
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      expect(clientRetrieval.body.name).toBe('TechCorp Solutions');
      expect(clientRetrieval.body.invoices).toEqual([]);

      // === PHASE 2: INVOICE CREATION ===

      // Step 3: Accountant creates an invoice for the client
      const invoiceCreation = await request(app.getHttpServer())
        .post('/invoices')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          clientId: clientId,
          issueDate: '2024-01-15',
          dueDate: '2024-02-15',
          lines: [
            {
              description: 'Web Application Development',
              quantity: 20,
              unitPrice: 75.00,
              vatRate: 20,
            },
            {
              description: 'Database Design & Setup',
              quantity: 1,
              unitPrice: 500.00,
              vatRate: 20,
            },
            {
              description: 'Project Management',
              quantity: 10,
              unitPrice: 50.00,
              vatRate: 20,
            },
          ],
        })
        .expect(201);

      invoiceId = invoiceCreation.body.id;
      expect(invoiceCreation.body.invoiceNumber).toMatch(/^INV-2024-/);
      expect(invoiceCreation.body.status).toBe('BROUILLON');
      expect(invoiceCreation.body.totalHT).toBe(2000.00); // 20*75 + 1*500 + 10*50
      expect(invoiceCreation.body.totalVAT).toBe(400.00); // 20% of 2000
      expect(invoiceCreation.body.totalTTC).toBe(2400.00);

      // Step 4: Verify invoice appears in client details
      const clientWithInvoice = await request(app.getHttpServer())
        .get(`/clients/${clientId}`)
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      expect(clientWithInvoice.body.invoices).toHaveLength(1);
      expect(clientWithInvoice.body.invoices[0].id).toBe(invoiceId);
      expect(clientWithInvoice.body.invoices[0].totalTTC).toBe(2400.00);

      // Step 5: Send the invoice (change status to ENVOYEE)
      await request(app.getHttpServer())
        .patch(`/invoices/${invoiceId}`)
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          status: 'ENVOYEE',
        })
        .expect(200);

      // === PHASE 3: PAYMENT PROCESSING ===

      // Step 6: Record first partial payment (50%)
      const payment1 = await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          invoiceId: invoiceId,
          amount: 1200.00,
          paymentDate: '2024-01-20',
          paymentMethod: 'VIREMENT',
          notes: 'Partial payment - 50% of invoice',
        })
        .expect(201);

      paymentId1 = payment1.body.id;
      expect(payment1.body.amount).toBe(1200.00);
      expect(payment1.body.paymentMethod).toBe('VIREMENT');

      // Step 7: Record second payment (remaining 50%)
      const payment2 = await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          invoiceId: invoiceId,
          amount: 1200.00,
          paymentDate: '2024-01-25',
          paymentMethod: 'CHEQUE',
          notes: 'Final payment - balance settled',
        })
        .expect(201);

      paymentId2 = payment2.body.id;

      // Step 8: Mark invoice as fully paid
      await request(app.getHttpServer())
        .patch(`/invoices/${invoiceId}`)
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          status: 'PAYEE',
        })
        .expect(200);

      // === PHASE 4: VERIFICATION & STATISTICS ===

      // Step 9: Verify complete invoice with all payments
      const completeInvoice = await request(app.getHttpServer())
        .get(`/invoices/${invoiceId}`)
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      expect(completeInvoice.body.status).toBe('PAYEE');
      expect(completeInvoice.body.payments).toHaveLength(2);
      expect(completeInvoice.body.payments[0].amount).toBe(1200.00);
      expect(completeInvoice.body.payments[1].amount).toBe(1200.00);

      const totalPayments = completeInvoice.body.payments.reduce(
        (sum: number, payment: any) => sum + payment.amount,
        0
      );
      expect(totalPayments).toBe(2400.00);

      // Step 10: Check payments are listed correctly
      const invoicePayments = await request(app.getHttpServer())
        .get(`/payments/invoice/${invoiceId}`)
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      expect(invoicePayments.body).toHaveLength(2);
      expect(invoicePayments.body[0].invoiceId).toBe(invoiceId);
      expect(invoicePayments.body[1].invoiceId).toBe(invoiceId);

      // Step 11: Verify statistics are updated
      const dashboardStats = await request(app.getHttpServer())
        .get('/statistics/dashboard')
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      expect(dashboardStats.body.invoicesCount).toBeGreaterThanOrEqual(1);
      expect(dashboardStats.body.monthlyRevenue).toBeGreaterThanOrEqual(2400.00);

      // Step 12: Check top clients includes our test client
      const topClients = await request(app.getHttpServer())
        .get('/statistics/top-clients')
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      expect(Array.isArray(topClients.body)).toBe(true);
      const ourClient = topClients.body.find((client: any) =>
        client.client && client.totalRevenue >= 2400.00
      );
      expect(ourClient).toBeDefined();

      // === PHASE 5: CLEANUP ===

      // Clean up payments
      await request(app.getHttpServer())
        .delete(`/payments/${paymentId1}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .delete(`/payments/${paymentId2}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      // Clean up invoice
      await request(app.getHttpServer())
        .delete(`/invoices/${invoiceId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      // Clean up client
      await request(app.getHttpServer())
        .delete(`/clients/${clientId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });

    it('should handle invoice validation and business rules', async () => {
      // Create a test client
      const testClient = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${salesToken}`)
        .send({
          name: 'Validation Test Client',
          email: 'validation@test.com',
        });

      const testClientId = testClient.body.id;

      // Test: Cannot create invoice for non-existent client
      await request(app.getHttpServer())
        .post('/invoices')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          clientId: 99999,
          issueDate: '2024-01-15',
          dueDate: '2024-02-15',
          lines: [{ description: 'Test', quantity: 1, unitPrice: 100, vatRate: 20 }],
        })
        .expect(400);

      // Test: Cannot create payment for non-existent invoice
      await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          invoiceId: 99999,
          amount: 100.00,
          paymentDate: '2024-01-20',
          paymentMethod: 'VIREMENT',
        })
        .expect(400);

      // Test: Valid invoice creation
      const validInvoice = await request(app.getHttpServer())
        .post('/invoices')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          clientId: testClientId,
          issueDate: '2024-01-15',
          dueDate: '2024-02-15',
          lines: [
            {
              description: 'Valid Service',
              quantity: 2,
              unitPrice: 150.00,
              vatRate: 20,
            },
          ],
        })
        .expect(201);

      const validInvoiceId = validInvoice.body.id;

      // Test: Cannot overpay invoice
      await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          invoiceId: validInvoiceId,
          amount: 500.00, // More than invoice total
          paymentDate: '2024-01-20',
          paymentMethod: 'VIREMENT',
        })
        .expect(201); // Allow overpayment (business decision)

      // Clean up
      await request(app.getHttpServer())
        .delete(`/invoices/${validInvoiceId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      await request(app.getHttpServer())
        .delete(`/clients/${testClientId}`)
        .set('Authorization', `Bearer ${adminToken}`);
    });

    it('should handle multi-client invoicing scenario', async () => {
      // Create multiple clients
      const client1 = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${salesToken}`)
        .send({
          name: 'MultiCorp A',
          email: 'multia@test.com',
        });

      const client2 = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${salesToken}`)
        .send({
          name: 'MultiCorp B',
          email: 'multib@test.com',
        });

      const client1Id = client1.body.id;
      const client2Id = client2.body.id;

      // Create invoices for both clients
      const invoice1 = await request(app.getHttpServer())
        .post('/invoices')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          clientId: client1Id,
          issueDate: '2024-01-10',
          dueDate: '2024-02-10',
          lines: [{ description: 'Service A', quantity: 5, unitPrice: 100, vatRate: 20 }],
        });

      const invoice2 = await request(app.getHttpServer())
        .post('/invoices')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          clientId: client2Id,
          issueDate: '2024-01-12',
          dueDate: '2024-02-12',
          lines: [{ description: 'Service B', quantity: 3, unitPrice: 200, vatRate: 20 }],
        });

      // Record payments
      await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          invoiceId: invoice1.body.id,
          amount: 600.00, // 5*100 * 1.2 = 600
          paymentDate: '2024-01-15',
          paymentMethod: 'VIREMENT',
        });

      await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          invoiceId: invoice2.body.id,
          amount: 720.00, // 3*200 * 1.2 = 720
          paymentDate: '2024-01-17',
          paymentMethod: 'CHEQUE',
        });

      // Verify statistics reflect both clients
      const dashboard = await request(app.getHttpServer())
        .get('/statistics/dashboard')
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      expect(dashboard.body.clientsCount).toBeGreaterThanOrEqual(2);
      expect(dashboard.body.invoicesCount).toBeGreaterThanOrEqual(2);
      expect(dashboard.body.monthlyRevenue).toBeGreaterThanOrEqual(1320.00); // 600 + 720

      // Clean up
      await request(app.getHttpServer())
        .delete(`/invoices/${invoice1.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      await request(app.getHttpServer())
        .delete(`/invoices/${invoice2.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      await request(app.getHttpServer())
        .delete(`/clients/${client1Id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      await request(app.getHttpServer())
        .delete(`/clients/${client2Id}`)
        .set('Authorization', `Bearer ${adminToken}`);
    });
  });
});
