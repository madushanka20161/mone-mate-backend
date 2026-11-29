// src/core/repository/accountTransfer.repository (full file)
import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  AccountTransaction,
  AccountTransactionDocument,
} from '../schemas/accountTransaction.schema';
import { AccountTransferInterface } from '../dto/sync.dto';
import { isBulkUpsertSuccessful } from '../helpers';

@Injectable()
export class AccountTransferRepository {
  constructor(
    @InjectModel(AccountTransaction.name)
    private readonly model: Model<AccountTransactionDocument>,
  ) { }

  // All active transfers. Not filtered by period.
  findAll(userId: Types.ObjectId): Promise<AccountTransaction[]> {
    return this.model
      .find({ userId, isDeleted: false })
      .sort({ date: 1 })
      .lean<AccountTransaction[]>()
      .exec();
  }

  // Out of fromAccount is negative, into toAccount is positive.
  netByAccount(userId: Types.ObjectId) {
    return this.model
      .aggregate<{ _id: string; net: number }>([
        { $match: { userId, isDeleted: false } },
        {
          $project: {
            legs: [
              { accountId: '$fromAccountId', net: { $multiply: ['$amount', -1] } },
              { accountId: '$toAccountId', net: '$toAmount' },
            ],
          },
        },
        { $unwind: '$legs' },
        { $group: { _id: '$legs.accountId', net: { $sum: '$legs.net' } } },
      ])
      .exec();
  }


  async upsertMany(userId: Types.ObjectId, items: AccountTransferInterface[]): Promise<boolean> {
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
                fromAccountId: item.fromAccountId,
                toAccountId: item.toAccountId,
                amount: item.fromAmount,
                toAmount: item.toAmount,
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
      Logger.error(`AccountTransferRepository - upsertMany: 'Account Transfer bulk upsert failed', ${error}`);

      return false;
    }
  }
}