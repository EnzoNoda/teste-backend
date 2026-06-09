import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Registro } from '../registro/registro.entity';
import { Usuario } from '../usuario/usuario.entity';

@Entity('empresa')
export class Empresa {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 150 })
  nome!: string;

  @OneToMany(() => Usuario, (usuario) => usuario.empresa)
  usuarios!: Usuario[];

  @OneToMany(() => Registro, (registro) => registro.empresa)
  registros!: Registro[];
}
