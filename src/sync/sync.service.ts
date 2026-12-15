// src/core/service/sync.service.ts
import { HttpStatus, Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import {
  AccountInterface,
  AccountTransferInterface,
  AccountView,
  CategoryInterface,
  RecordResult,
  SyncPullResult,
  SyncPushResult,
  TransactionInterface,
} from 'src/core/dto/sync.dto';
import { RecordType } from 'src/core/enum/sync.enum';
import { BadRequestException } from 'src/core/exception/badRequest.exception';
import {
  assertBatchSize,
  validateAccount,
  validateAccountTransfer,
  validateCategory,
  validateTransaction,
} from 'src/core/helpers/finance.validation';
import { AccountRepository } from 'src/core/repository/account.repository';
import { AccountTransferRepository } from 'src/core/repository/accountTransfer.repository';
import { CategoryRepository } from 'src/core/repository/category.repository';
import { TransactionRepository } from 'src/core/repository/transaction.repository';
import { SyncPushRequest } from 'src/core/request/syncpush.request';

function parseDate(value: string | undefined, code: string): Date | undefined {
  if (value === undefined || value === '') return undefined;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new BadRequestException(code);

  return date;
}

@Injectable()
export class SyncService {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly categories: CategoryRepository,
    private readonly transactions: TransactionRepository,
    private readonly transfers: AccountTransferRepository,
  ) { }

  // from is inclusive, to is exclusive. Both optional.
  // Only transactions are filtered by period. Accounts, categories and transfers are returned in full.
  async pull(userId: string, from?: string, to?: string): Promise<SyncPullResult> {
    const fromDate = parseDate(from, 'INVALID_FROM');
    const toDate = parseDate(to, 'INVALID_TO');

    if (fromDate && toDate && fromDate >= toDate) {
      throw new BadRequestException('INVALID_PERIOD');
    }

    const uid = new Types.ObjectId(userId);

    const [accounts, categories, transactions, transfers, txNet, transferNet] = await Promise.all([
      this.accounts.findByUser(uid),
      this.categories.findByUser(uid),
      this.transactions.findByPeriod(uid, fromDate, toDate),
      this.transfers.findAll(uid),
      this.transactions.netByAccount(uid),
      this.transfers.netByAccount(uid),
    ]);

    const net = new Map<string, number>();
    for (const row of [...txNet, ...transferNet]) {
      net.set(row._id, (net.get(row._id) ?? 0) + row.net);
    }

    const accountViews: AccountView[] = accounts.map((account) => ({
      ...account,
      balance: account.openingBalance + (net.get(account.id) ?? 0),
    }));

    return {
      accounts: accountViews,
      categories,
      transactions,
      accountTransactions: transfers,
    };
  }

  checkRecord<T extends { id: string }>(
    item: T,
    validate: (item: T) => void,
  ): { ok: true; item: T } | { ok: false; id: string; reason: string } {
    try {
      validate(item);
      return { ok: true, item };
    } catch (error) {
      const reason = error instanceof BadRequestException ? String(error.message) : 'INVALID_RECORD';
      return { ok: false, id: item?.id ?? '', reason };
    }
  }


  // Validates every record first. If any record is invalid, nothing is written.
  async push(userId: string, body: SyncPushRequest): Promise<SyncPushResult> {
    const accounts = body.accounts ?? [];
    const categories = body.categories ?? [];
    const transactions = body.transactions ?? [];
    const accountTransactions = body.accountTransactions ?? [];

    // const total = accounts.length + categories.length + transactions.length + accountTransactions.length;
    // if (total === 0) throw new BadRequestException('EMPTY_REQUEST');

    assertBatchSize(accounts, 'ACCOUNTS');
    assertBatchSize(categories, 'CATEGORIES');
    assertBatchSize(transactions, 'TRANSACTIONS');
    assertBatchSize(accountTransactions, 'ACCOUNT_TRANSACTIONS');

    const uid = new Types.ObjectId(userId);

    // Validate each record separately. Invalid ones are reported, valid ones are written.
    const accountCheck = accounts.map((item) => this.checkRecord(item, validateAccount));
    const categoryCheck = categories.map((item) => this.checkRecord(item, validateCategory));
    const transactionCheck = transactions.map((item) => this.checkRecord(item, validateTransaction));
    const transferCheck = accountTransactions.map((item) => this.checkRecord(item, validateAccountTransfer));

    const validAccounts = accountCheck.filter((c) => c.ok).map((c) => c.item);
    const validCategories = categoryCheck.filter((c) => c.ok).map((c) => c.item);
    const validTransactions = transactionCheck.filter((c) => c.ok).map((c) => c.item);
    const validTransfers = transferCheck.filter((c) => c.ok).map((c) => c.item);

    // Write in dependency order. A failed write for one type doesn't stop the others.
    // Writes run only for valid records, so failures here are database errors.
    if (validAccounts.length) await this.accounts.upsertMany(uid, validAccounts);
    if (validCategories.length) await this.categories.upsertMany(uid, validCategories);
    if (validTransactions.length) await this.transactions.upsertMany(uid, validTransactions);
    if (validTransfers.length) await this.transfers.upsertMany(uid, validTransfers);

    const toResult = (checks: ReturnType<typeof this.checkRecord<any>>[]): RecordResult[] =>
      checks.map((c) =>
        c.ok
          ? { id: c.item.id, success: true }
          : { id: c.id, success: false, reason: c.reason },
      );

    return {
      statusCode: HttpStatus.OK,
      data: {
        accounts: toResult(accountCheck),
        categories: toResult(categoryCheck),
        transactions: toResult(transactionCheck),
        accountTransactions: toResult(transferCheck),
      }
    };

    // // Validate everything before writing, so one bad record saves nothing.

    // accounts.forEach(validateAccount);
    // categories.forEach(validateCategory);
    // transactions.forEach(validateTransaction);
    // accountTransactions.forEach(validateAccountTransfer);



    // // Accounts and categories first, since transactions reference them.
    // if (accounts.length) await this.accounts.upsertMany(uid, accounts);
    // // if (categories.length) await this.categories.upsertMany(uid, categories);
    // // if (transactions.length) await this.transactions.upsertMany(uid, transactions);
    // // if (accountTransactions.length) await this.transfers.upsertMany(uid, accountTransactions);

    // return {
    //   accounts: accounts.length,
    //   categories: categories.length,
    //   transactions: transactions.length,
    //   accountTransactions: accountTransactions.length,
    // };
  }
}