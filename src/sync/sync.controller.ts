// src/core/controller/sync.controller.ts
import { Body, Controller, Get, HttpException, HttpStatus, Logger, Post, Query, Req } from '@nestjs/common';
import { SyncService } from './sync.service';
import type { CoreRequest } from 'src/core/request/core.request';
import type { SyncPushRequest } from 'src/core/request/syncpush.request';
// import type { SyncPushRequest } from 'src/core/dto/sync.dto';
// import { SyncService } from '../service/sync.service';
// import { SyncPushRequest } from '../dto/finance.dto';
// import type { CoreRequest } from '../request/core.request';

@Controller('sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  // GET /sync                                                    all data
  // GET /sync?from=2026-11-01T00:00:00Z&to=2026-12-01T00:00:00Z  transactions in that period
  @Get()
  async pull(@Req() request: CoreRequest, @Query('from') from?: string, @Query('to') to?: string) {
    Logger.log(`sync pull - email: ${request.authUser.email}, from: ${from ?? 'all'}, to: ${to ?? 'all'}`);

    try {
      return await this.syncService.pull(request.authUser.id, from, to);
    } catch (error) {
      if (error.status) {
        throw new HttpException(error.message, error.status);
      } else {
        throw new HttpException(
          'SERVER_ERROR',
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    }
  }

  // POST /sync  body: { items: [{ type, record }] }
  @Post()
  async push(@Req() request: CoreRequest, @Body() body: SyncPushRequest) {
    Logger.log(`sync push - email: ${request.authUser.email}, accounttrnsaction: ${body.accountTransactions.length}, account: ${body.accounts.length}, transactions: ${body.transactions.length}, categories: ${body.categories.length}`, );

    try {
      return await this.syncService.push(request.authUser.id, body);
    } catch (error) {
      if (error.status) {
        throw new HttpException(error.message, error.status);
      } else {
        throw new HttpException(
          'SERVER_ERROR',
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    }
  }
}