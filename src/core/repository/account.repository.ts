// src/core/repository/account.repository.ts (full file)
import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Account, AccountDocument } from '../schemas/account.schema';
import { AccountInterface } from '../dto/sync.dto';
import { isBulkUpsertSuccessful } from '../helpers';

@Injectable()
export class AccountRepository {
  constructor(
    @InjectModel(Account.name)
    private readonly model: Model<AccountDocument>,
  ) { }

  findByUser(userId: Types.ObjectId): Promise<Account[]> {
    return this.model
      .find({ userId })
      .sort({ createdDate: 1 })
      .lean()
      .exec();
  }

  findChangedSince(userId: Types.ObjectId, since?: Date, limit = 500) {
    const filter: FilterQuery<AccountDocument> = { userId };
    if (since) filter.updatedAt = { $gt: since };

    return this.model
      .find(filter)
      .sort({ updatedAt: 1 })
      .limit(limit)
      .lean()
      .exec();
  }

  async upsertMany(
    userId: Types.ObjectId,
    items: AccountInterface[],
  ): Promise<boolean> {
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
                name: item.name,
                balance: item.balance,
                openingBalance: item.openingBalance,
                currency: item.currency.toUpperCase(),
                isAddToTotal: item.isAddToTotal,
                icon: item.icon,
                iconColor: item.iconColor,
                createdDate: new Date(item.createdDate),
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
      Logger.error(`accountRepository - upsertMany: 'Account bulk upsert failed', ${error}`);

      return false;
    }
  }
}