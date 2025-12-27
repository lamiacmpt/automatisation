import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('settings')
export class Settings {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  key: string;

  @Column({ type: 'text', nullable: true })
  value: string;

  @Column({ type: 'varchar', nullable: true })
  description: string;

  @Column({ type: 'varchar', nullable: true })
  type: 'string' | 'number' | 'boolean' | 'json';

  @Column({ type: 'varchar', nullable: true })
  category: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Helper method to get typed value
  getTypedValue(): any {
    if (!this.value) return null;

    switch (this.type) {
      case 'number':
        return parseFloat(this.value);
      case 'boolean':
        return this.value.toLowerCase() === 'true';
      case 'json':
        try {
          return JSON.parse(this.value);
        } catch {
          return null;
        }
      default:
        return this.value;
    }
  }

  // Helper method to set typed value
  setTypedValue(value: any): void {
    if (value === null || value === undefined) {
      this.value = null;
      return;
    }

    if (this.type === 'json') {
      this.value = JSON.stringify(value);
    } else {
      this.value = String(value);
    }
  }
}
