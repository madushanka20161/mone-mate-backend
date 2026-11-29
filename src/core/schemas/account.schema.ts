// src/core/schemas/account.schema.ts (full file)
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { AccountInterface } from '../dto/sync.dto';

export type AccountDocument = HydratedDocument<Account>;

@Schema({ timestamps: {createdAt: false, updatedAt: true,}, collection: 'accounts' })
export class Account implements AccountInterface{
  @Prop({ type: String, required: true })
  id: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: String, required: true, trim: true, maxlength: 60 })
  name: string;

  // Cached value from the client. GET /accounts returns the computed balance instead.
  @Prop({ type: Number, default: 0 })
  balance: number;

  @Prop({ type: Number, default: 0 })
  openingBalance: number;

  @Prop({ type: String, required: true, uppercase: true, minlength: 3, maxlength: 3 })
  currency: string;

  @Prop({ type: Boolean, default: true })
  isAddToTotal: boolean;

  @Prop({ type: String, required: true, maxlength: 200 })
  icon: string;

  @Prop({ type: String, required: true, maxlength: 50 })
  iconColor: string;

  @Prop({ type: Date, required: true })
  createdDate: Date;

  updatedAt: Date;
}

export const AccountSchema = SchemaFactory.createForClass(Account);

// AccountSchema.index({ userId: 1, updatedAt: 1 });
// AccountSchema.index({ userId: 1, createdDate: 1 });
// AccountSchema.index({ userId: 1, id: 1 }, { unique: true });