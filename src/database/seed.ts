import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { Role } from '../common/enums/role.enum';

// Charger les variables d'environnement depuis .env
config();

async function seed() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'consulting_pro',
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    synchronize: false,
  });

  await dataSource.initialize();

  const userRepository = dataSource.getRepository(User);

  // Check if admin user exists
  const existingAdmin = await userRepository.findOne({
    where: { email: 'admin@consultingpro.fr' },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('Admin2024!Secure', 10);
    const admin = userRepository.create({
      email: 'admin@consultingpro.fr',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'System',
      role: Role.ADMIN,
      isActive: true,
    });

    await userRepository.save(admin);
    console.log('✅ Utilisateur administrateur créé:');
    console.log('   Email: admin@consultingpro.fr');
    console.log('   Mot de passe: Admin2024!Secure');
  } else {
    console.log('ℹ️  Utilisateur administrateur existe déjà');
  }

  // Create sample accountant
  const existingAccountant = await userRepository.findOne({
    where: { email: 'comptable@consultingpro.fr' },
  });

  if (!existingAccountant) {
    const hashedPassword = await bcrypt.hash('Comptable2024!Secure', 10);
    const accountant = userRepository.create({
      email: 'comptable@consultingpro.fr',
      password: hashedPassword,
      firstName: 'Jean',
      lastName: 'Dupont',
      role: Role.ACCOUNTANT,
      isActive: true,
    });

    await userRepository.save(accountant);
    console.log('✅ Utilisateur comptable créé:');
    console.log('   Email: comptable@consultingpro.fr');
    console.log('   Mot de passe: Comptable2024!Secure');
  }

  // Create sample sales user
  const existingSales = await userRepository.findOne({
    where: { email: 'commercial@consultingpro.fr' },
  });

  if (!existingSales) {
    const hashedPassword = await bcrypt.hash('Commercial2024!Secure', 10);
    const sales = userRepository.create({
      email: 'commercial@consultingpro.fr',
      password: hashedPassword,
      firstName: 'Marie',
      lastName: 'Martin',
      role: Role.SALES,
      isActive: true,
    });

    await userRepository.save(sales);
    console.log('✅ Utilisateur commercial créé:');
    console.log('   Email: commercial@consultingpro.fr');
    console.log('   Mot de passe: Commercial2024!Secure');
  }

  await dataSource.destroy();
}

seed().catch((error) => {
  console.error('❌ Erreur lors du seed:', error);
  process.exit(1);
});
