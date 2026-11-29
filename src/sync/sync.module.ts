// src/finance/sync.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Account, AccountSchema } from 'src/core/schemas/account.schema';
import { Category, CategorySchema } from 'src/core/schemas/category.schema';
import { Transaction, TransactionSchema } from 'src/core/schemas/transaction.schema';
import { AccountTransaction, AccountTransactionSchema } from 'src/core/schemas/accountTransaction.schema';
import { AccountRepository } from 'src/core/repository/account.repository';
import { CategoryRepository } from 'src/core/repository/category.repository';
import { TransactionRepository } from 'src/core/repository/transaction.repository';
import { AccountTransferRepository } from 'src/core/repository/accountTransfer.repository';
import { SyncController } from './sync.controller';
import { SyncService } from './sync.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Account.name, schema: AccountSchema },
      { name: Category.name, schema: CategorySchema },
      { name: Transaction.name, schema: TransactionSchema },
      { name: AccountTransaction.name, schema: AccountTransactionSchema },
    ]),
  ],
  controllers: [SyncController],
  providers: [
    AccountRepository,
    CategoryRepository,
    TransactionRepository,
    AccountTransferRepository,
    SyncService,
  ],
  exports: [SyncService],
})
export class SyncModule {}