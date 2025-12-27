import { validate } from 'class-validator';
import { CreateUserDto } from './create-user.dto';
import { Role } from '../../common/enums/role.enum';

describe('CreateUserDto', () => {
  let dto: CreateUserDto;

  beforeEach(() => {
    dto = new CreateUserDto();
  });

  it('should be defined', () => {
    expect(dto).toBeDefined();
  });

  describe('Validation', () => {
    it('should validate a valid DTO', async () => {
      dto.email = 'test@example.com';
      dto.password = 'password123';
      dto.firstName = 'John';
      dto.lastName = 'Doe';
      dto.role = Role.ADMIN;

      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    describe('email validation', () => {
      it('should reject invalid email', async () => {
        dto.email = 'invalid-email';
        dto.password = 'password123';
        dto.firstName = 'John';
        dto.lastName = 'Doe';
        dto.role = Role.ADMIN;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors[0].constraints).toHaveProperty('isEmail');
      });

      it('should reject empty email', async () => {
        dto.email = '';
        dto.password = 'password123';
        dto.firstName = 'John';
        dto.lastName = 'Doe';
        dto.role = Role.ADMIN;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
      });
    });

    describe('password validation', () => {
      it('should reject password too short', async () => {
        dto.email = 'test@example.com';
        dto.password = '12345'; // Less than 6 characters
        dto.firstName = 'John';
        dto.lastName = 'Doe';
        dto.role = Role.ADMIN;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors.find(error => error.property === 'password')?.constraints).toHaveProperty('minLength');
      });

      it('should accept password with minimum length', async () => {
        dto.email = 'test@example.com';
        dto.password = '123456'; // Exactly 6 characters
        dto.firstName = 'John';
        dto.lastName = 'Doe';
        dto.role = Role.ADMIN;

        const errors = await validate(dto);
        const passwordErrors = errors.filter(error => error.property === 'password');
        expect(passwordErrors.length).toBe(0);
      });

      it('should reject non-string password', async () => {
        dto.email = 'test@example.com';
        dto.password = 123456 as any;
        dto.firstName = 'John';
        dto.lastName = 'Doe';
        dto.role = Role.ADMIN;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors.find(error => error.property === 'password')?.constraints).toHaveProperty('isString');
      });
    });

    describe('firstName validation', () => {
      it('should accept firstName with value', async () => {
        dto.email = 'test@example.com';
        dto.password = 'password123';
        dto.firstName = 'John';
        dto.lastName = 'Doe';
        dto.role = Role.ADMIN;

        const errors = await validate(dto);
        const firstNameErrors = errors.filter(error => error.property === 'firstName');
        expect(firstNameErrors.length).toBe(0);
      });

      it('should reject non-string firstName', async () => {
        dto.email = 'test@example.com';
        dto.password = 'password123';
        dto.firstName = 123 as any;
        dto.lastName = 'Doe';
        dto.role = Role.ADMIN;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors.find(error => error.property === 'firstName')?.constraints).toHaveProperty('isString');
      });
    });

    describe('lastName validation', () => {
      it('should accept lastName with value', async () => {
        dto.email = 'test@example.com';
        dto.password = 'password123';
        dto.firstName = 'John';
        dto.lastName = 'Doe';
        dto.role = Role.ADMIN;

        const errors = await validate(dto);
        const lastNameErrors = errors.filter(error => error.property === 'lastName');
        expect(lastNameErrors.length).toBe(0);
      });

      it('should reject non-string lastName', async () => {
        dto.email = 'test@example.com';
        dto.password = 'password123';
        dto.firstName = 'John';
        dto.lastName = 123 as any;
        dto.role = Role.ADMIN;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors.find(error => error.property === 'lastName')?.constraints).toHaveProperty('isString');
      });
    });

    describe('role validation', () => {
      it('should accept valid role enum values', async () => {
        const validRoles = [Role.ADMIN, Role.ACCOUNTANT, Role.SALES];

        for (const role of validRoles) {
          dto.email = 'test@example.com';
          dto.password = 'password123';
          dto.firstName = 'John';
          dto.lastName = 'Doe';
          dto.role = role;

          const errors = await validate(dto);
          expect(errors.length).toBe(0);
        }
      });

      it('should reject invalid role', async () => {
        dto.email = 'test@example.com';
        dto.password = 'password123';
        dto.firstName = 'John';
        dto.lastName = 'Doe';
        dto.role = 'INVALID_ROLE' as any;

        const errors = await validate(dto);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors.find(error => error.property === 'role')?.constraints).toHaveProperty('isEnum');
      });
    });

    describe('isActive validation', () => {
      it('should accept undefined isActive (optional)', async () => {
        dto.email = 'test@example.com';
        dto.password = 'password123';
        dto.firstName = 'John';
        dto.lastName = 'Doe';
        dto.role = Role.ADMIN;
        // isActive is undefined

        const errors = await validate(dto);
        expect(errors.length).toBe(0);
      });

      it('should accept isActive as boolean', async () => {
        dto.email = 'test@example.com';
        dto.password = 'password123';
        dto.firstName = 'John';
        dto.lastName = 'Doe';
        dto.role = Role.ADMIN;
        dto.isActive = true;

        const errors = await validate(dto);
        expect(errors.length).toBe(0);
      });
    });
  });
});
