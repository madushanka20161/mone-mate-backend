// src/core/util/finance.validation.ts
import { BadRequestException } from 'src/core/exception/badRequest.exception';
import {
  AccountInterface,
  AccountTransferInterface,
  CategoryInterface,
  CategoryLimitInterface,
  TransactionInterface,
} from '../dto/sync.dto';
import { CategoryLimitType, TransactionType } from '../enum/sync.enum';

export const MAX_SYNC_BATCH = 500;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_ICON_LENGTH = 200;
const MAX_COLOR_LENGTH = 50;

const fail = (code: string): never => {
  throw new BadRequestException(code);
};

export function assertBatchSize(items: unknown[], label: string): void {
  if (items.length > MAX_SYNC_BATCH) {
    throw new BadRequestException(`${label}_BATCH_TOO_LARGE`);
  }
}

function assertUuid(value: unknown, code = 'INVALID_ID'): void {
  if (typeof value !== 'string' || !UUID_RE.test(value)) fail(code);
}

function assertName(value: unknown): void {
  if (typeof value !== 'string' || value.trim().length === 0 || value.length > 60) {
    fail('INVALID_NAME');
  }
}

function assertDate(value: unknown): void {
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) fail('INVALID_DATE');
}

function assertPositiveInt(value: unknown, code: string): void {
  if (!Number.isInteger(value) || (value as number) <= 0) fail(code);
}

function assertNonNegativeInt(value: unknown, code: string): void {
  if (!Number.isInteger(value) || (value as number) < 0) fail(code);
}

function assertIcon(value: unknown): void {
  if (typeof value !== 'string' || value.length === 0 || value.length > MAX_ICON_LENGTH) {
    fail('INVALID_ICON');
  }
}

function assertColor(value: unknown): void {
  if (typeof value !== 'string' || value.length === 0 || value.length > MAX_COLOR_LENGTH) {
    fail('INVALID_ICON_COLOR');
  }
}

function assertDescription(value: unknown): void {
  if (value != null && (typeof value !== 'string' || value.length > 500)) {
    fail('DESCRIPTION_TOO_LONG');
  }
}

function assertIsDeleted(value: unknown): void {
  if (value !== undefined && typeof value !== 'boolean') fail('INVALID_IS_DELETED');
}

function assertTransactionType(value: string): void {
  if (value !== TransactionType.INCOME && value !== TransactionType.EXPENSE) {
    fail('INVALID_TYPE');
  }
}

function assertLimit(limit: CategoryLimitInterface): void {
  if (typeof limit.limit !== 'number' || !Number.isFinite(limit.limit) || limit.limit < 0) {
    fail('INVALID_LIMIT');
  }
  if (limit.type === CategoryLimitType.PERCENTAGE) {
    if (limit.limit > 100) fail('INVALID_LIMIT_PERCENTAGE');
  } else if (limit.type === CategoryLimitType.VALUE) {
    if (!Number.isInteger(limit.limit)) fail('LIMIT_VALUE_MUST_BE_INTEGER');
  } else {
    fail('INVALID_LIMIT_TYPE');
  }
}

export function validateAccount(item: AccountInterface): void {
  assertUuid(item.id);
  assertName(item.name);
  if (!Number.isInteger(item.balance)) fail('BALANCE_MUST_BE_INTEGER');
  if (!Number.isInteger(item.openingBalance)) fail('OPENING_BALANCE_MUST_BE_INTEGER');
  // if (typeof item.currency !== 'string' || !/^[A-Za-z]{3}$/.test(item.currency)) {
  //   fail('INVALID_CURRENCY');
  // }
  if (typeof item.isAddToTotal !== 'boolean') fail('INVALID_IS_ADD_TO_TOTAL');
  assertIcon(item.icon);
  assertColor(item.iconColor);
  assertDate(item.createdDate);
}

export function validateCategory(item: CategoryInterface): void {
  // assertUuid(item._id);
  assertName(item.name);
  assertTransactionType(item.type);
  assertIcon(item.icon);
  assertColor(item.iconColor);
  assertNonNegativeInt(item.index, 'INVALID_INDEX');
  if (item.limit) assertLimit(item.limit);
}

export function validateTransaction(item: TransactionInterface): void {
  // assertUuid(item._id);
  // assertUuid(item.accountId, 'INVALID_ACCOUNT_ID');
  // assertUuid(item.categoryId, 'INVALID_CATEGORY_ID');
  console.error('')
  assertTransactionType(item.type);
  assertPositiveInt(item.amount, 'AMOUNT_MUST_BE_POSITIVE_INTEGER');
  assertDate(item.date);
  assertDescription(item.description);
  assertIsDeleted(item.isDeleted);
}

export function validateAccountTransfer(item: AccountTransferInterface): void {
  // assertUuid(item.id);
  // assertUuid(item.fromAccountId, 'INVALID_FROM_ACCOUNT_ID');
  // assertUuid(item.toAccountId, 'INVALID_TO_ACCOUNT_ID');
  console.error(item)
  if (item.fromAccountId === item.toAccountId) fail('TRANSFER_SAME_ACCOUNT');
  assertPositiveInt(item.fromAmount, 'FROM_AMOUNT_MUST_BE_POSITIVE_INTEGER');
  assertPositiveInt(item.toAmount, 'TO_AMOUNT_MUST_BE_POSITIVE_INTEGER');
  assertDate(item.date);
  assertDescription(item.description);
  assertIsDeleted(item.isDeleted);
}