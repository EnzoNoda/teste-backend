/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Empresa } from '../empresa/empresa.entity';
import { Usuario } from '../usuario/usuario.entity';

@Injectable()
export class DatabaseSeedService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(Empresa)
    private readonly empresaRepository: Repository<Empresa>,
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const empresaA = await this.upsertEmpresa('Empresa Alpha');
    const empresaB = await this.upsertEmpresa('Empresa Beta');

    await this.upsertUsuario({
      nome: 'Usuario Empresa Alpha',
      login: 'alpha@teste.com',
      senha: '123456',
      empresaId: empresaA.id,
    });

    await this.upsertUsuario({
      nome: 'Usuario Empresa Beta',
      login: 'beta@teste.com',
      senha: '123456',
      empresaId: empresaB.id,
    });
  }

  private async upsertEmpresa(nome: string): Promise<Empresa> {
    const empresaExistente = await this.empresaRepository.findOne({
      where: { nome },
    });

    if (empresaExistente) {
      return empresaExistente;
    }

    return this.empresaRepository.save(
      this.empresaRepository.create({
        nome,
      }),
    );
  }

  private async upsertUsuario(usuario: {
    nome: string;
    login: string;
    senha: string;
    empresaId: number;
  }): Promise<Usuario> {
    const usuarioExistente = await this.usuarioRepository.findOne({
      where: { login: usuario.login },
    });

    if (usuarioExistente) {
      return usuarioExistente;
    }

    const senhaHash = await bcrypt.hash(usuario.senha, 10);

    return this.usuarioRepository.save(
      this.usuarioRepository.create({
        nome: usuario.nome,
        login: usuario.login,
        senha: senhaHash,
        empresaId: usuario.empresaId,
      }),
    );
  }
}
