// src/core/schemas/accountTransaction.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { AccountTransferInterface } from '../dto/sync.dto';

export type AccountTransactionDocument = HydratedDocument<AccountTransaction>;

@Schema({ timestamps: { createdAt: false, updatedAt: true }, collection: 'accountTransactions' })
export class AccountTransaction implements AccountTransferInterface {
  @Prop({ type: String, required: true })
  id: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: String, required: true })
  fromAccountId: string;

  @Prop({ type: String, required: true })
  toAccountId: string;

  // Leaves fromAccount.
  @Prop({ type: Number, required: true })
  fromAmount: number;

  // Enters toAccount. Differs from amount when currencies differ.
  @Prop({ type: Number, required: true })
  toAmount: number;

  @Prop({ type: Date, required: true })
  date: Date;

  @Prop({ type: String, default: null })
  description: string | null;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;

  updatedAt: Date;
}

export const AccountTransactionSchema = SchemaFactory.createForClass(AccountTransaction);

// AccountTransactionSchema.index({ userId: 1, fromAccountId: 1, date: -1 });
// AccountTransactionSchema.index({ userId: 1, toAccountId: 1, date: -1 });
// AccountTransactionSchema.index({ userId: 1, updatedAt: 1 });