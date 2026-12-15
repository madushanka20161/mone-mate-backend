import { CategoryLimitType, TransactionType } from "../enum/sync.enum";
import { Account } from "../schemas/account.schema";
import { Category } from "../schemas/category.schema";
import { Transaction } from "../schemas/transaction.schema";
import { AccountTransaction } from "../schemas/accountTransaction.schema";

export interface AccountInterface {
  id: string;
  name: string;
  balance: number;
  openingBalance: number;
  currency: string;
  isAddToTotal: boolean;
  icon: string;              // IconData
  iconColor: string;         // Color
  createdDate: Date;
}

export interface CategoryLimitInterface {
  limit: number;
  type: CategoryLimitType;
}

export interface CategoryInterface {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;              // IconData
  iconColor: string;         // Color
  index: number;             // display order
  limit?: CategoryLimitInterface | null;
}

export interface TransactionInterface {
  id: string;
  accountId: string;
  categoryId: string;
  type: TransactionType;
  amount: number;
  date: Date;
  description?: string | null;
  isDeleted?: boolean;
}

export interface AccountTransferInterface {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  fromAmount: number;
  toAmount: number;
  date: Date;
  description?: string | null;
  isDeleted?: boolean;
}

export interface SyncPushResult {
  statusCode: number;
  data: {
    accounts: RecordResult[];
    categories: RecordResult[];
    transactions: RecordResult[];
    accountTransactions: RecordResult[];
  }
}

export interface SyncPullResult {
  accounts: AccountView[];
  categories: Category[];
  transactions: Transaction[];
  accountTransactions: AccountTransaction[];
}

export interface RecordResult {
  id: string;
  success: boolean;
  reason?: string;   // error code when success is false
}

// Account as returned by the API: balance is computed on the server.
export type AccountView = Omit<Account, 'balance'> & { balance: number };