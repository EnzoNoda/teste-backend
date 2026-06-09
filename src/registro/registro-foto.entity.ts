import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Registro } from './registro.entity';

@Entity('registro_foto')
export class RegistroFoto {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index({ unique: true })
  @Column({ name: 'client_id', type: 'varchar', length: 64 })
  clientId!: string;

  @Column({ name: 'registro_id', nullable: true })
  registroId?: number;

  @Index()
  @Column({ name: 'registro_client_id', type: 'varchar', length: 64 })
  registroClientId!: string;

  @Column({ type: 'text' })
  uri!: string;

  @Column({ name: 'file_name', type: 'varchar', length: 255, nullable: true })
  fileName?: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  type?: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @ManyToOne(() => Registro, (registro) => registro.fotos, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'registro_id' })
  registro?: Registro;
}
