import { Role } from '../../src/common/enums/role.enum';

describe('Enums Validation (Functional)', () => {
  describe('Role Enum', () => {
    it('should have ADMIN role defined', () => {
      expect(Role.ADMIN).toBeDefined();
      expect(Role.ADMIN).toBe('admin');
    });

    it('should have ACCOUNTANT role defined', () => {
      expect(Role.ACCOUNTANT).toBeDefined();
      expect(Role.ACCOUNTANT).toBe('comptable');
    });

    it('should have SALES role defined', () => {
      expect(Role.SALES).toBeDefined();
      expect(Role.SALES).toBe('commercial');
    });

    it('should contain all expected roles', () => {
      const expectedRoles = ['admin', 'comptable', 'commercial'];
      const actualRoles = Object.values(Role);

      expectedRoles.forEach(role => {
        expect(actualRoles).toContain(role);
      });

      expect(actualRoles).toHaveLength(expectedRoles.length);
    });

    it('should have enum properties', () => {
      // Test that enum values are accessible
      expect(Role.ADMIN).toBeDefined();
      expect(Role.ACCOUNTANT).toBeDefined();
      expect(Role.SALES).toBeDefined();

      // Test that enum has the correct number of values
      const enumKeys = Object.keys(Role);
      expect(enumKeys).toHaveLength(3);
    });
  });

  describe('Role Hierarchy', () => {
    it('should define proper role hierarchy', () => {
      // ADMIN should have highest privileges
      expect(Role.ADMIN).toBe('admin');

      // ACCOUNTANT should be different from ADMIN
      expect(Role.ACCOUNTANT).not.toBe(Role.ADMIN);
      expect(Role.ACCOUNTANT).toBe('comptable');

      // SALES should be different from others
      expect(Role.SALES).not.toBe(Role.ADMIN);
      expect(Role.SALES).not.toBe(Role.ACCOUNTANT);
      expect(Role.SALES).toBe('commercial');
    });
  });

  describe('Role Values', () => {
    it('should only contain string values', () => {
      const roles = Object.values(Role);
      roles.forEach(role => {
        expect(typeof role).toBe('string');
        expect(role.length).toBeGreaterThan(0);
      });
    });

    it('should have consistent naming convention', () => {
      const roles = Object.values(Role);
      roles.forEach(role => {
        expect(typeof role).toBe('string');
        expect(role.length).toBeGreaterThan(0);
        expect(role).toMatch(/^[a-z]+$/); // Only lowercase letters
      });
    });
  });
});
