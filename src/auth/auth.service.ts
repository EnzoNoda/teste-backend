/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Usuario } from '../usuario/usuario.entity';
import { LoginDto } from './dto/login.dto';
import { AuthTokenPayload } from './interfaces/auth-token-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    private readonly jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const login = loginDto.login?.trim();
    const senha = loginDto.senha?.trim();

    if (!login || !senha) {
      throw new BadRequestException('Login e senha sao obrigatorios.');
    }

    const usuario = await this.usuarioRepository.findOne({
      where: { login },
      relations: { empresa: true },
    });

    if (!usuario) {
      throw new UnauthorizedException('Login ou senha invalidos.');
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
      throw new UnauthorizedException('Login ou senha invalidos.');
    }

    const payload: AuthTokenPayload = {
      sub: usuario.id,
      nome: usuario.nome,
      login: usuario.login,
      empresaId: usuario.empresaId,
    };

    return {
      accessToken: await this.jwtService.signAsync(payload),
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        login: usuario.login,
        empresaId: usuario.empresaId,
        empresa: usuario.empresa
          ? {
              id: usuario.empresa.id,
              nome: usuario.empresa.nome,
            }
          : null,
      },
    };
  }
}
