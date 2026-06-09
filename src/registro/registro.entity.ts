import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Empresa } from '../empresa/empresa.entity';
import { Usuario } from '../usuario/usuario.entity';
import { RegistroFoto } from './registro-foto.entity';
import { RegistroTipo } from './registro-tipo.enum';

@Entity('registro')
export class Registro {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index({ unique: true })
  @Column({ name: 'client_id', type: 'varchar', length: 64 })
  clientId!: string;

  @Column({ name: 'empresa_id' })
  empresaId!: number;

  @Column({ name: 'usuario_id' })
  usuarioId!: number;

  @Column({ type: 'enum', enum: RegistroTipo })
  tipo!: RegistroTipo;

  @Column({ name: 'data_hora', type: 'datetime' })
  dataHora!: Date;

  @Column({ type: 'text' })
  descricao!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @ManyToOne(() => Empresa, (empresa) => empresa.registros, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'empresa_id' })
  empresa!: Empresa;

  @ManyToOne(() => Usuario, (usuario) => usuario.registros, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'usuario_id' })
  usuario!: Usuario;

  @OneToMany(() => RegistroFoto, (foto) => foto.registro)
  fotos!: RegistroFoto[];
}
