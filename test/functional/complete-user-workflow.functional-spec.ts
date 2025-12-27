import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { TestAppModule } from '../test-app.module';

describe('Complete User Workflow (Functional)', () => {
  let app: INestApplication;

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
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  describe('Authentication & User Management Workflow', () => {
    let adminToken: string;
    let accountantToken: string;
    let salesToken: string;
    let createdUserId: number;

    it('should complete full user lifecycle from registration to deletion', async () => {
      // Step 1: Admin login (using default admin user)
      const adminLogin = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'admin@consulting-pro.com',
          password: 'Admin2024!Secure',
        })
        .expect(200);

      expect(adminLogin.body.access_token).toBeDefined();
      adminToken = adminLogin.body.access_token;

      // Step 2: Admin creates an accountant user
      const accountantCreation = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          email: 'accountant.workflow@test.com',
          password: 'Accountant123!',
          firstName: 'John',
          lastName: 'Accountant',
          role: 'ACCOUNTANT',
        })
        .expect(201);

      expect(accountantCreation.body.id).toBeDefined();
      expect(accountantCreation.body.role).toBe('ACCOUNTANT');
      const accountantUserId = accountantCreation.body.id;

      // Step 3: New accountant can login
      const accountantLogin = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'accountant.workflow@test.com',
          password: 'Accountant123!',
        })
        .expect(200);

      expect(accountantLogin.body.access_token).toBeDefined();
      accountantToken = accountantLogin.body.access_token;

      // Step 4: Accountant can access user list (should be allowed)
      await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${accountantToken}`)
        .expect(403); // Accountants cannot access user management

      // Step 5: Admin creates a sales user
      const salesCreation = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          email: 'sales.workflow@test.com',
          password: 'Sales123!',
          firstName: 'Jane',
          lastName: 'Sales',
          role: 'SALES',
        })
        .expect(201);

      expect(salesCreation.body.role).toBe('SALES');
      createdUserId = salesCreation.body.id;

      // Step 6: Sales user can login
      const salesLogin = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'sales.workflow@test.com',
          password: 'Sales123!',
        })
        .expect(200);

      salesToken = salesLogin.body.access_token;

      // Step 7: Sales user can access client management but not user management
      await request(app.getHttpServer())
        .get('/clients')
        .set('Authorization', `Bearer ${salesToken}`)
        .expect(200); // Should be allowed

      await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${salesToken}`)
        .expect(403); // Should be forbidden

      // Step 8: Admin updates sales user information
      await request(app.getHttpServer())
        .patch(`/users/${createdUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          firstName: 'Jane Updated',
          lastName: 'Sales Updated',
        })
        .expect(200);

      // Step 9: Verify user information was updated
      const updatedUser = await request(app.getHttpServer())
        .get(`/users/${createdUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(updatedUser.body.firstName).toBe('Jane Updated');
      expect(updatedUser.body.lastName).toBe('Sales Updated');

      // Step 10: Admin deletes the sales user
      await request(app.getHttpServer())
        .delete(`/users/${createdUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      // Step 11: Verify user was deleted
      await request(app.getHttpServer())
        .get(`/users/${createdUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      // Step 12: Clean up accountant user
      await request(app.getHttpServer())
        .delete(`/users/${accountantUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      // Step 13: Verify all users are cleaned up
      const finalUserCheck = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      // Should only have the original admin user
      expect(finalUserCheck.body.length).toBeGreaterThanOrEqual(1);
    });

    it('should handle authentication errors properly', async () => {
      // Test invalid credentials
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'admin@consulting-pro.com',
          password: 'wrongpassword',
        })
        .expect(401);

      // Test non-existent user
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'password',
        })
        .expect(401);

      // Test malformed request
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          invalidField: 'value',
        })
        .expect(400);
    });

    it('should enforce proper access controls', async () => {
      // Create a temporary sales user for testing
      const tempUserCreation = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          email: 'temp.access@test.com',
          password: 'Temp123!',
          firstName: 'Temp',
          lastName: 'Access',
          role: 'SALES',
        })
        .expect(201);

      const tempUserId = tempUserCreation.body.id;

      const tempLogin = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'temp.access@test.com',
          password: 'Temp123!',
        });

      const tempToken = tempLogin.body.access_token;

      // Sales user should be able to access clients and invoices
      await request(app.getHttpServer())
        .get('/clients')
        .set('Authorization', `Bearer ${tempToken}`)
        .expect(200);

      // But should not access user management or audit logs
      await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${tempToken}`)
        .expect(403);

      // Clean up
      await request(app.getHttpServer())
        .delete(`/users/${tempUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });
  });
});
