import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { TestAppModule } from '../test-app.module';

describe('Dashboard & Analytics (Functional)', () => {
  let app: INestApplication;
  let adminToken: string;
  let accountantToken: string;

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

    // Setup admin token
    const adminLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'admin@consulting-pro.com',
        password: 'Admin2024!Secure',
      });
    adminToken = adminLogin.body.access_token;

    // Create accountant for testing
    await request(app.getHttpServer())
      .post('/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        email: 'accountant.analytics@test.com',
        password: 'Analytics123!',
        firstName: 'Analytics',
        lastName: 'Accountant',
        role: 'ACCOUNTANT',
      });

    const accountantLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'accountant.analytics@test.com',
        password: 'Analytics123!',
      });
    accountantToken = accountantLogin.body.access_token;
  });

  afterAll(async () => {
    // Clean up test user
    try {
      const testUser = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .then(res => res.body.find((u: any) => u.email === 'accountant.analytics@test.com'));

      if (testUser) {
        await request(app.getHttpServer())
          .delete(`/users/${testUser.id}`)
          .set('Authorization', `Bearer ${adminToken}`);
      }
    } catch (error) {
      // Ignore cleanup errors
    }

    if (app) {
      await app.close();
    }
  });

  describe('Dashboard Statistics Workflow', () => {
    let clientIds: number[] = [];
    let invoiceIds: number[] = [];

    beforeAll(async () => {
      // Create test data for meaningful statistics
      const clientsData = [
        { name: 'Alpha Corp', email: 'alpha@test.com' },
        { name: 'Beta LLC', email: 'beta@test.com' },
        { name: 'Gamma Inc', email: 'gamma@test.com' },
        { name: 'Delta Ltd', email: 'delta@test.com' },
      ];

      // Create clients
      for (const clientData of clientsData) {
        const client = await request(app.getHttpServer())
          .post('/clients')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(clientData);
        clientIds.push(client.body.id);
      }

      // Create invoices for different clients with different amounts and dates
      const invoicesData = [
        { clientId: clientIds[0], amount: 1200, date: '2024-01-15' },
        { clientId: clientIds[0], amount: 800, date: '2024-01-20' },
        { clientId: clientIds[1], amount: 2400, date: '2024-01-18' },
        { clientId: clientIds[2], amount: 600, date: '2024-01-25' },
        { clientId: clientIds[3], amount: 1800, date: '2024-01-22' },
        { clientId: clientIds[1], amount: 3000, date: '2024-02-01' }, // Different month
      ];

      for (const invoiceData of invoicesData) {
        const invoice = await request(app.getHttpServer())
          .post('/invoices')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            clientId: invoiceData.clientId,
            issueDate: invoiceData.date,
            dueDate: new Date(new Date(invoiceData.date).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            lines: [{
              description: 'Test Service',
              quantity: Math.floor(invoiceData.amount / 120), // Calculate quantity based on amount
              unitPrice: 100,
              vatRate: 20,
            }],
          });
        invoiceIds.push(invoice.body.id);

        // Create payments for some invoices
        if (Math.random() > 0.3) { // 70% of invoices get paid
          await request(app.getHttpServer())
            .post('/payments')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
              invoiceId: invoice.body.id,
              amount: invoice.body.totalTTC,
              paymentDate: new Date(new Date(invoiceData.date).getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              paymentMethod: Math.random() > 0.5 ? 'VIREMENT' : 'CHEQUE',
              notes: 'Payment processed',
            });

          // Mark invoice as paid
          await request(app.getHttpServer())
            .patch(`/invoices/${invoice.body.id}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ status: 'PAYEE' });
        }
      }
    }, 60000); // Increase timeout for data creation

    afterAll(async () => {
      // Clean up all test data
      try {
        // Delete payments first
        for (const invoiceId of invoiceIds) {
          try {
            const payments = await request(app.getHttpServer())
              .get(`/payments/invoice/${invoiceId}`)
              .set('Authorization', `Bearer ${adminToken}`);

            for (const payment of payments.body) {
              await request(app.getHttpServer())
                .delete(`/payments/${payment.id}`)
                .set('Authorization', `Bearer ${adminToken}`);
            }
          } catch (error) {
            // Continue cleanup
          }
        }

        // Delete invoices
        for (const invoiceId of invoiceIds) {
          try {
            await request(app.getHttpServer())
              .delete(`/invoices/${invoiceId}`)
              .set('Authorization', `Bearer ${adminToken}`);
          } catch (error) {
            // Continue cleanup
          }
        }

        // Delete clients
        for (const clientId of clientIds) {
          try {
            await request(app.getHttpServer())
              .delete(`/clients/${clientId}`)
              .set('Authorization', `Bearer ${adminToken}`);
          } catch (error) {
            // Continue cleanup
          }
        }
      } catch (error) {
        // Ignore cleanup errors in tests
      }
    });

    it('should provide accurate dashboard statistics', async () => {
      const dashboard = await request(app.getHttpServer())
        .get('/statistics/dashboard')
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      expect(dashboard.body).toHaveProperty('clientsCount');
      expect(dashboard.body).toHaveProperty('invoicesCount');
      expect(dashboard.body).toHaveProperty('monthlyRevenue');
      expect(dashboard.body).toHaveProperty('unpaidInvoicesCount');

      // Verify counts are reasonable
      expect(dashboard.body.clientsCount).toBeGreaterThanOrEqual(4);
      expect(dashboard.body.invoicesCount).toBeGreaterThanOrEqual(6);
      expect(dashboard.body.monthlyRevenue).toBeGreaterThan(0);
    });

    it('should calculate monthly revenue correctly', async () => {
      const monthlyRevenue = await request(app.getHttpServer())
        .get('/statistics/monthly-revenue')
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      expect(monthlyRevenue.body).toHaveProperty('totalRevenue');
      expect(monthlyRevenue.body).toHaveProperty('invoiceCount');
      expect(monthlyRevenue.body).toHaveProperty('month');
      expect(monthlyRevenue.body).toHaveProperty('year');

      // Should have revenue for January 2024
      expect(monthlyRevenue.body.totalRevenue).toBeGreaterThan(0);
      expect(monthlyRevenue.body.invoiceCount).toBeGreaterThan(0);
      expect(monthlyRevenue.body.month).toBe(1); // January
      expect(monthlyRevenue.body.year).toBe(2024);
    });

    it('should rank top clients by revenue', async () => {
      const topClients = await request(app.getHttpServer())
        .get('/statistics/top-clients')
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      expect(Array.isArray(topClients.body)).toBe(true);
      expect(topClients.body.length).toBeGreaterThan(0);

      // Each client should have proper structure
      topClients.body.forEach((clientStat: any) => {
        expect(clientStat).toHaveProperty('client');
        expect(clientStat).toHaveProperty('totalRevenue');
        expect(clientStat).toHaveProperty('invoiceCount');
        expect(clientStat.totalRevenue).toBeGreaterThan(0);
        expect(clientStat.invoiceCount).toBeGreaterThan(0);
      });

      // Should be ordered by revenue (highest first)
      for (let i = 1; i < topClients.body.length; i++) {
        expect(topClients.body[i-1].totalRevenue).toBeGreaterThanOrEqual(topClients.body[i].totalRevenue);
      }
    });

    it('should track unpaid invoices accurately', async () => {
      const unpaidInvoices = await request(app.getHttpServer())
        .get('/statistics/unpaid-invoices')
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      expect(unpaidInvoices.body).toHaveProperty('totalUnpaid');
      expect(unpaidInvoices.body).toHaveProperty('totalOverdue');
      expect(unpaidInvoices.body).toHaveProperty('invoiceCount');
      expect(unpaidInvoices.body).toHaveProperty('overdueCount');

      // Unpaid amount should be >= 0
      expect(unpaidInvoices.body.totalUnpaid).toBeGreaterThanOrEqual(0);
      expect(unpaidInvoices.body.invoiceCount).toBeGreaterThanOrEqual(0);
    });

    it('should provide real-time statistics updates', async () => {
      // Get initial statistics
      const initialStats = await request(app.getHttpServer())
        .get('/statistics/dashboard')
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      const initialRevenue = initialStats.body.monthlyRevenue;
      const initialCount = initialStats.body.invoicesCount;

      // Create a new invoice
      const newInvoice = await request(app.getHttpServer())
        .post('/invoices')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          clientId: clientIds[0],
          issueDate: '2024-01-30',
          dueDate: '2024-03-01',
          lines: [{
            description: 'Additional Service',
            quantity: 1,
            unitPrice: 500,
            vatRate: 20,
          }],
        });

      // Create payment for the new invoice
      await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          invoiceId: newInvoice.body.id,
          amount: newInvoice.body.totalTTC,
          paymentDate: '2024-01-31',
          paymentMethod: 'VIREMENT',
        });

      // Mark as paid
      await request(app.getHttpServer())
        .patch(`/invoices/${newInvoice.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'PAYEE' });

      // Get updated statistics
      const updatedStats = await request(app.getHttpServer())
        .get('/statistics/dashboard')
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      // Statistics should be updated
      expect(updatedStats.body.monthlyRevenue).toBeGreaterThanOrEqual(initialRevenue + 600); // 500 * 1.2
      expect(updatedStats.body.invoicesCount).toBe(initialCount + 1);

      // Clean up the additional invoice
      await request(app.getHttpServer())
        .delete(`/payments/${newInvoice.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .catch(() => {}); // Ignore if no payments

      await request(app.getHttpServer())
        .delete(`/invoices/${newInvoice.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
    });

    it('should handle role-based access to statistics', async () => {
      // Admin should have full access
      await request(app.getHttpServer())
        .get('/statistics/dashboard')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/statistics/top-clients')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      // Accountant should have access
      await request(app.getHttpServer())
        .get('/statistics/dashboard')
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/statistics/monthly-revenue')
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      // Create a sales user for testing
      const salesCreation = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          email: 'sales.stats@test.com',
          password: 'SalesStats123!',
          firstName: 'Stats',
          lastName: 'Sales',
          role: 'SALES',
        });

      const salesLogin = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'sales.stats@test.com',
          password: 'SalesStats123!',
        });

      const salesToken = salesLogin.body.access_token;

      // Sales should have limited access to statistics
      await request(app.getHttpServer())
        .get('/statistics/dashboard')
        .set('Authorization', `Bearer ${salesToken}`)
        .expect(200); // Basic dashboard access

      // Clean up sales user
      await request(app.getHttpServer())
        .delete(`/users/${salesCreation.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
    });

    it('should handle empty or minimal data scenarios', async () => {
      // Create a scenario with minimal data
      const minimalClient = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Minimal Data Client',
          email: 'minimal@test.com',
        });

      const dashboard = await request(app.getHttpServer())
        .get('/statistics/dashboard')
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(200);

      // Should still return valid statistics even with minimal data
      expect(typeof dashboard.body.clientsCount).toBe('number');
      expect(typeof dashboard.body.invoicesCount).toBe('number');
      expect(typeof dashboard.body.monthlyRevenue).toBe('number');

      // Clean up
      await request(app.getHttpServer())
        .delete(`/clients/${minimalClient.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
    });
  });
});
