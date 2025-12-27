import { validate } from 'class-validator';
import { LoginDto } from '../../src/auth/dto/login.dto';
import { CreateUserDto } from '../../src/users/dto/create-user.dto';
import { CreateClientDto } from '../../src/clients/dto/create-client.dto';
import { Role } from '../../src/common/enums/role.enum';

describe('DTO Validation (Functional)', () => {
  describe('LoginDto', () => {
    it('should validate correct login data', async () => {
      const dto = new LoginDto();
      dto.email = 'test@example.com';
      dto.password = 'password123';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid email', async () => {
      const dto = new LoginDto();
      dto.email = 'invalid-email';
      dto.password = 'password123';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isEmail');
    });

    it('should reject missing email', async () => {
      const dto = new LoginDto();
      dto.password = 'password123';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reject missing password', async () => {
      const dto = new LoginDto();
      dto.email = 'test@example.com';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('CreateUserDto', () => {
    it('should validate correct user data', async () => {
      const dto = new CreateUserDto();
      dto.email = 'test@example.com';
      dto.password = 'password123';
      dto.firstName = 'John';
      dto.lastName = 'Doe';
      dto.role = Role.ADMIN;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject password too short', async () => {
      const dto = new CreateUserDto();
      dto.email = 'test@example.com';
      dto.password = '123'; // Too short
      dto.firstName = 'John';
      dto.lastName = 'Doe';
      dto.role = Role.ADMIN;

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.find(error => error.property === 'password')?.constraints).toHaveProperty('minLength');
    });

    it('should reject invalid role', async () => {
      const dto = new CreateUserDto();
      dto.email = 'test@example.com';
      dto.password = 'password123';
      dto.firstName = 'John';
      dto.lastName = 'Doe';
      dto.role = 'INVALID_ROLE' as any;

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.find(error => error.property === 'role')?.constraints).toHaveProperty('isEnum');
    });

    it('should accept optional isActive field', async () => {
      const dto = new CreateUserDto();
      dto.email = 'test@example.com';
      dto.password = 'password123';
      dto.firstName = 'John';
      dto.lastName = 'Doe';
      dto.role = Role.ADMIN;
      dto.isActive = false;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });

  describe('CreateClientDto', () => {
    it('should validate correct client data', async () => {
      const dto = new CreateClientDto();
      dto.name = 'Test Company';
      dto.siret = '12345678901234';
      dto.address = '123 Test Street';
      dto.email = 'test@company.com';
      dto.phone = '+33123456789';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept valid optional fields', async () => {
      const dto = new CreateClientDto();
      dto.name = 'Test Company';
      dto.siret = '12345678901234'; // Valid SIRET format
      dto.address = '123 Test Street';
      dto.email = 'test@company.com';
      dto.phone = '+33123456789';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid email format', async () => {
      const dto = new CreateClientDto();
      dto.name = 'Test Company';
      dto.siret = '12345678901234';
      dto.address = '123 Test Street';
      dto.email = 'invalid-email-format';
      dto.phone = '+33123456789';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.find(error => error.property === 'email')?.constraints).toHaveProperty('isEmail');
    });

    it('should accept minimal valid data', async () => {
      const dto = new CreateClientDto();
      dto.name = 'Test Company';
      // Only name is required, others are optional

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });

  describe('Cross-DTO Consistency', () => {
    it('should ensure LoginDto and CreateUserDto use same email validation', async () => {
      // Test that both DTOs accept the same valid email
      const validEmail = 'valid.email@example.com';

      const loginDto = new LoginDto();
      loginDto.email = validEmail;
      loginDto.password = 'password123';

      const userDto = new CreateUserDto();
      userDto.email = validEmail;
      userDto.password = 'password123';
      userDto.firstName = 'John';
      userDto.lastName = 'Doe';
      userDto.role = Role.ADMIN;

      const loginErrors = await validate(loginDto);
      const userErrors = await validate(userDto);

      expect(loginErrors).toHaveLength(0);
      expect(userErrors).toHaveLength(0);
    });

    it('should ensure both DTOs reject same invalid email', async () => {
      const invalidEmail = 'invalid-email-format';

      const loginDto = new LoginDto();
      loginDto.email = invalidEmail;
      loginDto.password = 'password123';

      const userDto = new CreateUserDto();
      userDto.email = invalidEmail;
      userDto.password = 'password123';
      userDto.firstName = 'John';
      userDto.lastName = 'Doe';
      userDto.role = Role.ADMIN;

      const loginErrors = await validate(loginDto);
      const userErrors = await validate(userDto);

      expect(loginErrors.length).toBeGreaterThan(0);
      expect(userErrors.length).toBeGreaterThan(0);
    });
  });
});
