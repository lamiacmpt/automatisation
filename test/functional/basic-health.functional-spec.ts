import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from '../../src/health.controller';

describe('Basic Health Check (Functional)', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  describe('Health Controller', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });

    it('should return health status', () => {
      const result = controller.getHealth();
      expect(result).toHaveProperty('status', 'ok');
      expect(result).toHaveProperty('timestamp');
    });
  });
});
