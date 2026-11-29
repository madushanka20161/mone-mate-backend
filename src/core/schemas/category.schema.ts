// src/core/schemas/category.schema.ts (full file)
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { CategoryLimitType, TransactionType } from '../enum/sync.enum';
import { CategoryInterface, CategoryLimitInterface } from '../dto/sync.dto';

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ _id: false })
export class CategoryLimit implements CategoryLimitInterface {
  @Prop({ type: Number, required: true })
  limit: number;

  @Prop({ type: String, enum: Object.values(CategoryLimitType), required: true })
  type: CategoryLimitType;
}

@Schema({ timestamps: {createdAt: false, updatedAt: true}, collection: 'categories' })
export class Category implements CategoryInterface {
  @Prop({ type: String, required: true })
  id: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: String, required: true, trim: true, maxlength: 60 })
  name: string;

  @Prop({ type: String, enum: Object.values(TransactionType), required: true })
  type: TransactionType;

  @Prop({ type: String, required: true, maxlength: 200 })
  icon: string;

  @Prop({ type: String, required: true, maxlength: 50 })
  iconColor: string;

  @Prop({ type: Number, required: true })
  index: number;

  @Prop({ type: CategoryLimit, default: null })
  limit: CategoryLimit | null;

  updatedAt: Date;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

// CategorySchema.index({ userId: 1, updatedAt: 1 });
// CategorySchema.index({ userId: 1, type: 1, index: 1 });