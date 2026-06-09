import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { RegistroFoto } from '../registro/registro-foto.entity';
import { Registro } from '../registro/registro.entity';
import { SyncController } from './sync.controller';
import { SyncService } from './sync.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Registro, RegistroFoto])],
  controllers: [SyncController],
  providers: [SyncService],
})
export class SyncModule {}
