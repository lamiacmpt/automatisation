import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Settings } from '../entities/settings.entity';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Settings)
    private settingsRepository: Repository<Settings>,
  ) {}

  async getAll(): Promise<Settings[]> {
    return this.settingsRepository.find({
      order: { category: 'ASC', key: 'ASC' },
    });
  }

  async getByKey(key: string): Promise<Settings | null> {
    return this.settingsRepository.findOne({ where: { key } });
  }

  async getValue(key: string, defaultValue: any = null): Promise<any> {
    const setting = await this.getByKey(key);
    return setting ? setting.getTypedValue() : defaultValue;
  }

  async setValue(key: string, value: any, type: 'string' | 'number' | 'boolean' | 'json' = 'string', description?: string, category?: string): Promise<Settings> {
    let setting = await this.getByKey(key);

    if (!setting) {
      setting = this.settingsRepository.create({
        key,
        description,
        type,
        category,
      });
    }

    setting.setTypedValue(value);
    return this.settingsRepository.save(setting);
  }

  async updateSetting(key: string, value: any): Promise<Settings | null> {
    const setting = await this.getByKey(key);
    if (!setting) return null;

    setting.setTypedValue(value);
    return this.settingsRepository.save(setting);
  }

  async deleteSetting(key: string): Promise<boolean> {
    const result = await this.settingsRepository.delete({ key });
    return result.affected > 0;
  }

  // Initialize default settings
  async initializeDefaultSettings(): Promise<void> {
    const defaultSettings = [
      {
        key: 'app.name',
        value: 'Consulting Pro',
        type: 'string' as const,
        description: 'Nom de l\'application',
        category: 'Application',
      },
      {
        key: 'company.name',
        value: 'Consulting Pro',
        type: 'string' as const,
        description: 'Nom de l\'entreprise',
        category: 'Entreprise',
      },
      {
        key: 'company.siret',
        value: '123 456 789 00012',
        type: 'string' as const,
        description: 'Numéro SIRET de l\'entreprise',
        category: 'Entreprise',
      },
      {
        key: 'company.vat_number',
        value: 'FR12 345678901',
        type: 'string' as const,
        description: 'Numéro de TVA intracommunautaire',
        category: 'Entreprise',
      },
      {
        key: 'company.address',
        value: '123 Rue Example, 75001 Paris',
        type: 'string' as const,
        description: 'Adresse de l\'entreprise',
        category: 'Entreprise',
      },
      {
        key: 'company.email',
        value: 'contact@consultingpro.fr',
        type: 'string' as const,
        description: 'Email de contact',
        category: 'Entreprise',
      },
      {
        key: 'invoice.default_vat_rate',
        value: 20,
        type: 'number' as const,
        description: 'Taux de TVA par défaut (%)',
        category: 'Facturation',
      },
      {
        key: 'invoice.due_date_days',
        value: 30,
        type: 'number' as const,
        description: 'Nombre de jours pour l\'échéance par défaut',
        category: 'Facturation',
      },
      {
        key: 'invoice.reminder_days',
        value: 30,
        type: 'number' as const,
        description: 'Nombre de jours de retard pour déclencher les relances',
        category: 'Facturation',
      },
      {
        key: 'invoice.late_fee_rate',
        value: 3,
        type: 'number' as const,
        description: 'Taux des pénalités de retard (multiplicateur du taux légal)',
        category: 'Facturation',
      },
      {
        key: 'invoice.fixed_fee',
        value: 40,
        type: 'number' as const,
        description: 'Indemnité forfaitaire pour frais de recouvrement (€)',
        category: 'Facturation',
      },
      {
        key: 'security.session_timeout',
        value: 480, // 8 hours in minutes
        type: 'number' as const,
        description: 'Timeout de session en minutes',
        category: 'Sécurité',
      },
      {
        key: 'audit.enabled',
        value: true,
        type: 'boolean' as const,
        description: 'Activer les logs d\'audit',
        category: 'Audit',
      },
      {
        key: 'notifications.email_enabled',
        value: false,
        type: 'boolean' as const,
        description: 'Activer les notifications par email',
        category: 'Notifications',
      },
    ];

    for (const defaultSetting of defaultSettings) {
      const existing = await this.getByKey(defaultSetting.key);
      if (!existing) {
        await this.setValue(
          defaultSetting.key,
          defaultSetting.value,
          defaultSetting.type,
          defaultSetting.description,
          defaultSetting.category,
        );
      }
    }
  }
}
