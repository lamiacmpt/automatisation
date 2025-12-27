import { Injectable, OnModuleInit } from '@nestjs/common';
import { SettingsService } from '../services/settings.service';

@Injectable()
export class SettingsInitProvider implements OnModuleInit {
  constructor(private readonly settingsService: SettingsService) {}

  async onModuleInit() {
    try {
      await this.settingsService.initializeDefaultSettings();
      console.log('✅ Paramètres par défaut initialisés');
    } catch (error) {
      console.error('❌ Erreur lors de l\'initialisation des paramètres:', error);
    }
  }
}
