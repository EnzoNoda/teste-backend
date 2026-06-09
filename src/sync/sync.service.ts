/* eslint-disable @typescript-eslint/no-base-to-string */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { RegistroFoto } from '../registro/registro-foto.entity';
import { Registro } from '../registro/registro.entity';
import { RegistroTipo } from '../registro/registro-tipo.enum';
import { AuthTokenPayload } from '../auth/interfaces/auth-token-payload.interface';
import { SyncChanges, SyncResponse, WatermelonRecord } from './sync.types';

@Injectable()
export class SyncService {
  constructor(
    @InjectRepository(Registro)
    private readonly registroRepository: Repository<Registro>,
    @InjectRepository(RegistroFoto)
    private readonly registroFotoRepository: Repository<RegistroFoto>,
  ) {}

  async pullChanges(
    user: AuthTokenPayload,
    lastPulledAt?: number,
  ): Promise<SyncResponse> {
    const timestamp = Date.now();
    const lastPulledAtDate = lastPulledAt ? new Date(lastPulledAt) : null;

    const registroWhere = {
      empresaId: user.empresaId,
      ...(lastPulledAtDate ? { updatedAt: MoreThan(lastPulledAtDate) } : {}),
    };

    const registros = await this.registroRepository.find({
      where: registroWhere,
    });

    const fotosQuery = this.registroFotoRepository
      .createQueryBuilder('foto')
      .innerJoin('foto.registro', 'registro')
      .where('registro.empresa_id = :empresaId', { empresaId: user.empresaId });

    if (lastPulledAtDate) {
      fotosQuery.andWhere('foto.updated_at > :lastPulledAt', {
        lastPulledAt: lastPulledAtDate,
      });
    }

    const fotos = await fotosQuery.getMany();

    return {
      changes: {
        lancamentos: this.asUpdatedChanges(
          registros.map((registro) => this.toLancamentoRecord(registro)),
        ),
        lancamento_fotos: this.asUpdatedChanges(
          fotos.map((foto) => this.toLancamentoFotoRecord(foto)),
        ),
      },
      timestamp,
    };
  }

  async pushChanges(
    user: AuthTokenPayload,
    changes: SyncChanges,
  ): Promise<void> {
    const lancamentos = changes.lancamentos;
    const fotos = changes.lancamento_fotos;

    for (const deletedId of lancamentos?.deleted ?? []) {
      const registro = await this.registroRepository.findOne({
        where: { clientId: deletedId, empresaId: user.empresaId },
      });

      if (registro) {
        await this.registroRepository.delete(registro.id);
      }
    }

    for (const record of [
      ...(lancamentos?.created ?? []),
      ...(lancamentos?.updated ?? []),
    ]) {
      await this.upsertRegistro(user, record);
    }

    for (const deletedId of fotos?.deleted ?? []) {
      await this.registroFotoRepository.delete({ clientId: deletedId });
    }

    for (const record of [
      ...(fotos?.created ?? []),
      ...(fotos?.updated ?? []),
    ]) {
      await this.upsertFoto(user, record);
    }
  }

  private async upsertRegistro(
    user: AuthTokenPayload,
    record: WatermelonRecord,
  ): Promise<void> {
    const existing = await this.registroRepository.findOne({
      where: { clientId: record.id, empresaId: user.empresaId },
    });

    const registro = existing ?? this.registroRepository.create();

    registro.clientId = record.id;
    registro.empresaId = user.empresaId;
    registro.usuarioId = user.sub;
    registro.tipo = String(record.tipo) as RegistroTipo;
    registro.dataHora = new Date(String(record.data_hora));
    registro.descricao = String(record.descricao ?? '');

    await this.registroRepository.save(registro);
  }

  private async upsertFoto(
    user: AuthTokenPayload,
    record: WatermelonRecord,
  ): Promise<void> {
    const registroClientId = String(record.lancamento_id ?? '');
    const registro = await this.registroRepository.findOne({
      where: { clientId: registroClientId, empresaId: user.empresaId },
    });
    const existing = await this.registroFotoRepository.findOne({
      where: { clientId: record.id },
    });

    const foto = existing ?? this.registroFotoRepository.create();

    foto.clientId = record.id;
    foto.registroId = registro?.id;
    foto.registroClientId = registroClientId;
    foto.uri = String(record.uri ?? '');
    foto.fileName = record.file_name ? String(record.file_name) : null;
    foto.type = record.type ? String(record.type) : null;

    await this.registroFotoRepository.save(foto);
  }

  private asUpdatedChanges(records: WatermelonRecord[]): Required<{
    created?: WatermelonRecord[];
    updated?: WatermelonRecord[];
    deleted?: string[];
  }> {
    return { created: [], updated: records, deleted: [] };
  }

  private toLancamentoRecord(registro: Registro): WatermelonRecord {
    return {
      id: registro.clientId,
      tipo: registro.tipo,
      data_hora: registro.dataHora.toISOString(),
      descricao: registro.descricao,
      sincronizado: true,
      created_at: registro.createdAt.getTime(),
      updated_at: registro.updatedAt.getTime(),
    };
  }

  private toLancamentoFotoRecord(foto: RegistroFoto): WatermelonRecord {
    return {
      id: foto.clientId,
      lancamento_id: foto.registroClientId,
      uri: foto.uri,
      file_name: foto.fileName,
      type: foto.type,
      sincronizado: true,
      created_at: foto.createdAt.getTime(),
      updated_at: foto.updatedAt.getTime(),
    };
  }
}
