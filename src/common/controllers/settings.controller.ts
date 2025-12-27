import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards } from '@nestjs/common';
import { SettingsService } from '../services/settings.service';
import { SimpleAuthGuard } from '../guards/simple-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { Role } from '../enums/role.enum';

@Controller('settings')
@UseGuards(SimpleAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  getAll() {
    return this.settingsService.getAll();
  }

  @Get(':key')
  getByKey(@Param('key') key: string) {
    return this.settingsService.getByKey(key);
  }

  @Post('initialize')
  async initialize() {
    await this.settingsService.initializeDefaultSettings();
    return { message: 'Paramètres par défaut initialisés' };
  }

  @Put(':key')
  async update(@Param('key') key: string, @Body() body: { value: any }) {
    const result = await this.settingsService.updateSetting(key, body.value);
    if (!result) {
      throw new Error('Paramètre non trouvé');
    }
    return result;
  }

  @Delete(':key')
  async delete(@Param('key') key: string) {
    const deleted = await this.settingsService.deleteSetting(key);
    if (!deleted) {
      throw new Error('Paramètre non trouvé');
    }
    return { message: 'Paramètre supprimé' };
  }
}
