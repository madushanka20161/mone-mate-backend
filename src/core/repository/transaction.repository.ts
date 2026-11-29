// src/core/repository/transaction.repository.ts (full file)
import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Transaction, TransactionDocument } from '../schemas/transaction.schema';
import { TransactionInterface } from '../dto/sync.dto';
import { isBulkUpsertSuccessful } from '../helpers';

@Injectable()
export class TransactionRepository {
  constructor(
    @InjectModel(Transaction.name)
    private readonly model: Model<TransactionDocument>,
  ) { }

  // Active transactions. If from or to is given, returns those with date in [from, to).
  findByPeriod(userId: Types.ObjectId, from?: Date, to?: Date): Promise<Transaction[]> {
    const filter: FilterQuery<TransactionDocument> = { userId, isDeleted: false };

    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = from;
      if (to) filter.date.$lt = to;
    }

    return this.model
      .find(filter)
      .sort({ date: 1 })
      .lean<Transaction[]>()
      .exec();
  }

  // Signed net per account: income adds, expense subtracts. Always all history, never filtered by period.
  netByAccount(userId: Types.ObjectId) {
    return this.model
      .aggregate<{ _id: string; net: number }>([
        { $match: { userId, isDeleted: false } },
        {
          $group: {
            _id: '$accountId',
            net: {
              $sum: {
                $cond: [
                  { $eq: ['$type', 'income'] },
                  '$amount',
                  { $multiply: ['$amount', -1] },
                ],
              },
            },
          },
        },
      ])
      .exec();
  }

  async upsertMany(userId: Types.ObjectId, items: TransactionInterface[]): Promise<boolean> {
    if (items.length === 0) {
      return true;
    }

    try {
      const result = await this.model.bulkWrite(
        items.map((item) => ({
          updateOne: {
            filter: { id: item.id, userId },
            update: {
              $set: {
                accountId: item.accountId,
                categoryId: item.categoryId,
                type: item.type,
                amount: item.amount,
                date: new Date(item.date),
                description: item.description ?? null,
                isDeleted: item.isDeleted ?? false,
              },
            },
            upsert: true,
          },
        })),
        {
          ordered: false,
          throwOnValidationError: true,
        },
      );

      return isBulkUpsertSuccessful(items.length, result);

    } catch (error) {
      Logger.error(`transactionRepository - upsertMany: 'Transaction bulk upsert failed', ${error}`);

      return false;
    }
  }
}