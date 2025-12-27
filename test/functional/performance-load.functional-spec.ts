import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { TestAppModule } from '../test-app.module';

describe('Performance & Load Testing (Functional)', () => {
  let app: INestApplication;
  let adminToken: string;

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

    // Get admin token
    const adminLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'admin@consulting-pro.com',
        password: 'Admin2024!Secure',
      });
    adminToken = adminLogin.body.access_token;
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  describe('Response Time Performance', () => {
    it('should respond to health check under 100ms', async () => {
      const startTime = Date.now();

      await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      const responseTime = Date.now() - startTime;
      expect(responseTime).toBeLessThan(100);
    });

    it('should authenticate user under 200ms', async () => {
      const startTime = Date.now();

      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'admin@consulting-pro.com',
          password: 'Admin2024!Secure',
        })
        .expect(200);

      const responseTime = Date.now() - startTime;
      expect(responseTime).toBeLessThan(200);
    });

    it('should retrieve dashboard under 300ms', async () => {
      const startTime = Date.now();

      await request(app.getHttpServer())
        .get('/statistics/dashboard')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      const responseTime = Date.now() - startTime;
      expect(responseTime).toBeLessThan(300);
    });
  });

  describe('Concurrent Operations Load Test', () => {
    let testClientIds: number[] = [];

    beforeAll(async () => {
      // Create 10 test clients for concurrent operations
      const createPromises = [];
      for (let i = 0; i < 10; i++) {
        createPromises.push(
          request(app.getHttpServer())
            .post('/clients')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
              name: `Load Test Client ${i}`,
              email: `loadtest${i}@test.com`,
            })
        );
      }

      const results = await Promise.all(createPromises);
      testClientIds = results.map(res => res.body.id);
    }, 30000);

    afterAll(async () => {
      // Clean up test clients
      const deletePromises = testClientIds.map(clientId =>
        request(app.getHttpServer())
          .delete(`/clients/${clientId}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .catch(() => {}) // Ignore errors during cleanup
      );

      await Promise.all(deletePromises);
    });

    it('should handle 10 concurrent client retrievals efficiently', async () => {
      const startTime = Date.now();

      // Retrieve all test clients concurrently
      const retrievePromises = testClientIds.map(clientId =>
        request(app.getHttpServer())
          .get(`/clients/${clientId}`)
          .set('Authorization', `Bearer ${adminToken}`)
      );

      const responses = await Promise.all(retrievePromises);

      // All requests should succeed
      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('id');
        expect(response.body).toHaveProperty('name');
      });

      const totalTime = Date.now() - startTime;
      const avgTimePerRequest = totalTime / testClientIds.length;

      // Average response time should be under 150ms per request
      expect(avgTimePerRequest).toBeLessThan(150);
      expect(totalTime).toBeLessThan(2000); // Total under 2 seconds
    });

    it('should handle bulk invoice creation under load', async () => {
      const startTime = Date.now();

      // Create 5 invoices concurrently for different clients
      const invoicePromises = testClientIds.slice(0, 5).map(clientId =>
        request(app.getHttpServer())
          .post('/invoices')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            clientId: clientId,
            issueDate: '2024-01-15',
            dueDate: '2024-02-15',
            lines: [{
              description: 'Load test service',
              quantity: 1,
              unitPrice: 100,
              vatRate: 20,
            }],
          })
      );

      const responses = await Promise.all(invoicePromises);

      // All invoices should be created successfully
      responses.forEach(response => {
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('id');
        expect(response.body).toHaveProperty('invoiceNumber');
        expect(response.body.totalTTC).toBe(120); // 100 * 1.2
      });

      const totalTime = Date.now() - startTime;
      const avgTimePerInvoice = totalTime / 5;

      // Average creation time should be under 300ms per invoice
      expect(avgTimePerInvoice).toBeLessThan(300);
      expect(totalTime).toBeLessThan(2000); // Total under 2 seconds

      // Clean up invoices
      const cleanupPromises = responses.map(response =>
        request(app.getHttpServer())
          .delete(`/invoices/${response.body.id}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .catch(() => {}) // Ignore errors during cleanup
      );

      await Promise.all(cleanupPromises);
    });
  });

  describe('Memory and Resource Usage', () => {
    it('should maintain stable performance under sustained load', async () => {
      const operationCount = 15;
      const responseTimes: number[] = [];

      // Perform sustained operations to test memory stability
      for (let i = 0; i < operationCount; i++) {
        const startTime = Date.now();

        await request(app.getHttpServer())
          .get('/statistics/dashboard')
          .set('Authorization', `Bearer ${adminToken}`)
          .expect(200);

        const responseTime = Date.now() - startTime;
        responseTimes.push(responseTime);

        // Small delay to simulate real usage patterns
        await new Promise(resolve => setTimeout(resolve, 20));
      }

      const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
      const maxResponseTime = Math.max(...responseTimes);
      const minResponseTime = Math.min(...responseTimes);

      // Performance should remain consistent
      expect(avgResponseTime).toBeLessThan(250);
      expect(maxResponseTime).toBeLessThan(500);
      expect(minResponseTime).toBeGreaterThan(0);

      // Response times should not degrade significantly over time
      const firstHalf = responseTimes.slice(0, operationCount / 2);
      const secondHalf = responseTimes.slice(operationCount / 2);

      const avgFirstHalf = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
      const avgSecondHalf = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

      // Second half should not be more than 50% slower than first half
      expect(avgSecondHalf / avgFirstHalf).toBeLessThan(1.5);
    });
  });

  describe('Error Handling Performance', () => {
    it('should handle validation errors quickly', async () => {
      const startTime = Date.now();

      // Send multiple invalid requests
      const invalidRequests = [];
      for (let i = 0; i < 5; i++) {
        invalidRequests.push(
          request(app.getHttpServer())
            .post('/clients')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
              name: '', // Invalid: empty name
              email: 'invalid-email', // Invalid: bad format
            })
        );
      }

      const responses = await Promise.all(invalidRequests);
      const totalTime = Date.now() - startTime;

      // All should return validation errors (400)
      responses.forEach(response => {
        expect(response.status).toBe(400);
      });

      // Error handling should be fast
      expect(totalTime).toBeLessThan(1000);
    });

    it('should handle authentication errors efficiently', async () => {
      const startTime = Date.now();

      // Send multiple invalid authentication attempts
      const invalidAuthRequests = [];
      for (let i = 0; i < 5; i++) {
        invalidAuthRequests.push(
          request(app.getHttpServer())
            .get('/clients')
            .set('Authorization', 'Bearer invalid-token')
        );
      }

      const responses = await Promise.all(invalidAuthRequests);
      const totalTime = Date.now() - startTime;

      // All should return 401 Unauthorized
      responses.forEach(response => {
        expect(response.status).toBe(401);
      });

      // Auth error handling should be very fast
      expect(totalTime).toBeLessThan(500);
    });
  });

  describe('Database Query Performance', () => {
    let performanceClientIds: number[] = [];

    beforeAll(async () => {
      // Create 20 clients for performance testing
      const createPromises = [];
      for (let i = 0; i < 20; i++) {
        createPromises.push(
          request(app.getHttpServer())
            .post('/clients')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
              name: `Performance Client ${i}`,
              email: `perf${i}@test.com`,
              siret: `${i.toString().padStart(14, '0')}`,
            })
        );
      }

      const results = await Promise.all(createPromises);
      performanceClientIds = results.map(res => res.body.id);
    }, 60000);

    afterAll(async () => {
      // Clean up performance test clients
      const deletePromises = performanceClientIds.map(clientId =>
        request(app.getHttpServer())
          .delete(`/clients/${clientId}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .catch(() => {}) // Ignore errors during cleanup
      );

      await Promise.all(deletePromises);
    });

    it('should handle large dataset queries efficiently', async () => {
      const startTime = Date.now();

      // Query all clients (should include our 20 test clients + existing ones)
      const response = await request(app.getHttpServer())
        .get('/clients')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      const responseTime = Date.now() - startTime;

      // Should return at least our 20 test clients
      expect(response.body.length).toBeGreaterThanOrEqual(20);

      // Response time should be reasonable even with larger datasets
      expect(responseTime).toBeLessThan(1000); // Under 1 second
    });

    it('should handle complex statistics calculations', async () => {
      // Create some test invoices and payments for statistics
      const testInvoices = [];
      for (let i = 0; i < 5; i++) {
        const clientId = performanceClientIds[i];
        const invoice = await request(app.getHttpServer())
          .post('/invoices')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            clientId: clientId,
            issueDate: '2024-01-15',
            dueDate: '2024-02-15',
            lines: [{
              description: 'Performance test service',
              quantity: 1,
              unitPrice: 200 + i * 50, // Different amounts
              vatRate: 20,
            }],
          });

        testInvoices.push(invoice.body.id);

        // Add payment for some invoices
        if (i < 3) {
          await request(app.getHttpServer())
            .post('/payments')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
              invoiceId: invoice.body.id,
              amount: invoice.body.totalTTC,
              paymentDate: '2024-01-20',
              paymentMethod: 'VIREMENT',
            });

          await request(app.getHttpServer())
            .patch(`/invoices/${invoice.body.id}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ status: 'PAYEE' });
        }
      }

      const startTime = Date.now();

      // Test complex statistics query
      const dashboardStats = await request(app.getHttpServer())
        .get('/statistics/dashboard')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      const responseTime = Date.now() - startTime;

      // Verify statistics are calculated
      expect(dashboardStats.body).toHaveProperty('clientsCount');
      expect(dashboardStats.body).toHaveProperty('invoicesCount');
      expect(dashboardStats.body).toHaveProperty('monthlyRevenue');

      // Statistics calculation should be under 500ms
      expect(responseTime).toBeLessThan(500);

      // Clean up test invoices and payments
      for (const invoiceId of testInvoices) {
        try {
          // Delete payments first
          const payments = await request(app.getHttpServer())
            .get(`/payments/invoice/${invoiceId}`)
            .set('Authorization', `Bearer ${adminToken}`);

          for (const payment of payments.body) {
            await request(app.getHttpServer())
              .delete(`/payments/${payment.id}`)
              .set('Authorization', `Bearer ${adminToken}`);
          }

          // Delete invoice
          await request(app.getHttpServer())
            .delete(`/invoices/${invoiceId}`)
            .set('Authorization', `Bearer ${adminToken}`);
        } catch (error) {
          // Continue cleanup
        }
      }
    });
  });

  describe('API Rate Limiting and Stability', () => {
    it('should handle rapid successive requests', async () => {
      const requestCount = 10;
      const responseTimes: number[] = [];

      // Send rapid requests
      for (let i = 0; i < requestCount; i++) {
        const startTime = Date.now();

        await request(app.getHttpServer())
          .get('/health')
          .expect(200);

        const responseTime = Date.now() - startTime;
        responseTimes.push(responseTime);

        // Minimal delay
        await new Promise(resolve => setTimeout(resolve, 5));
      }

      const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
      const maxResponseTime = Math.max(...responseTimes);

      // Performance should remain stable under rapid requests
      expect(avgResponseTime).toBeLessThan(50);
      expect(maxResponseTime).toBeLessThan(100);
    });

    it('should maintain API availability under load', async () => {
      // Test API health during load
      const healthChecks = [];
      for (let i = 0; i < 5; i++) {
        healthChecks.push(
          request(app.getHttpServer())
            .get('/health')
            .expect(200)
        );
      }

      const results = await Promise.all(healthChecks);

      // All health checks should pass
      results.forEach(result => {
        expect(result.status).toBe(200);
        expect(result.body.status).toBe('ok');
      });
    });
  });
});
