import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { User } from '../src/users/entities/user.entity';
import { Client } from '../src/clients/entities/client.entity';
import { UsersModule } from '../src/users/users.module';
import { ClientsModule } from '../src/clients/clients.module';
import { AuthModule } from '../src/auth/auth.module';
import { HealthController } from '../src/health.controller';

@Module({
  imports: [
    // Configuration pour les tests
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env.test',
    }),

    // Base de données SQLite en mémoire pour les tests
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: ':memory:',
      entities: [User, Client],
      synchronize: true,
      dropSchema: true,
      logging: false,
    }),

    // Modules de l'application (seulement ceux nécessaires pour les tests de base)
    UsersModule,
    ClientsModule,
    AuthModule,
  ],
  controllers: [HealthController],
})
export class TestAppModule {}
