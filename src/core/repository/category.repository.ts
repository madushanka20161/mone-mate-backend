// src/core/repository/category.repository.ts (full file)
import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, MongooseBulkWriteResult, Types } from 'mongoose';
import { Category, CategoryDocument } from '../schemas/category.schema';
import { CategoryInterface } from '../dto/sync.dto';
import { isBulkUpsertSuccessful } from '../helpers';

@Injectable()
export class CategoryRepository {
  constructor(
    @InjectModel(Category.name)
    private readonly model: Model<CategoryDocument>,
  ) { }

  findByUser(userId: Types.ObjectId) {
    return this.model
      .find({ userId })
      .sort({ type: 1, index: 1 })
      .lean()
      .exec();
  }

  findChangedSince(userId: Types.ObjectId, since?: Date, limit = 500) {
    const filter: FilterQuery<CategoryDocument> = { userId };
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
    items: CategoryInterface[],
  ): Promise<boolean> {
    if (items.length === 0) {
      return true;
    }
    console.error(items)
    try {
      const result = await this.model.bulkWrite(
        items.map((item) => ({
          updateOne: {
            filter: { id: item.id, userId },
            update: {
              $set: {
                name: item.name,
                type: item.type,
                icon: item.icon,
                iconColor: item.iconColor,
                index: item.index,
                limit: item.limit ?? null,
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
      Logger.error(`categoryRepository - upsertMany: 'Category bulk upsert failed', ${error}`);

      return false;
    }
  }
}
