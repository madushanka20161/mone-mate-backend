// src/core/schemas/transaction.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { TransactionType } from '../enum/sync.enum';
import { TransactionInterface } from '../dto/sync.dto';

export type TransactionDocument = HydratedDocument<Transaction>;

@Schema({ timestamps: { createdAt: false, updatedAt: true }, collection: 'transactions' })
export class Transaction implements TransactionInterface{
  @Prop({ type: String, required: true })
  id: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: String, required: true })
  accountId: string;

  @Prop({ type: String, required: true })
  categoryId: string;

  @Prop({ type: String, enum: Object.values(TransactionType), required: true })
  type: TransactionType;

  @Prop({ type: Number, required: true })
  amount: number;

  @Prop({ type: Date, required: true })
  date: Date;

  @Prop({ type: String, default: null })
  description: string | null;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;

  updatedAt: Date;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);

// TransactionSchema.index({ userId: 1, date: -1 });
// TransactionSchema.index({ userId: 1, accountId: 1, date: -1 });
// TransactionSchema.index({ userId: 1, categoryId: 1, date: -1 });
// TransactionSchema.index({ userId: 1, updatedAt: 1 });