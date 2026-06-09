import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface';
import { SyncService } from './sync.service';
import type { SyncChanges } from './sync.types';

@UseGuards(JwtAuthGuard)
@Controller('sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Get()
  pull(
    @Req() request: AuthenticatedRequest,
    @Query('last_pulled_at') lastPulledAt?: string,
  ) {
    return this.syncService.pullChanges(
      request.user!,
      lastPulledAt ? Number(lastPulledAt) : undefined,
    );
  }

  @Post()
  async push(
    @Req() request: AuthenticatedRequest,
    @Body() changes: SyncChanges,
  ) {
    await this.syncService.pushChanges(request.user!, changes);
    return { ok: true };
  }
}
