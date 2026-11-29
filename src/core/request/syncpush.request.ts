import { AccountInterface, AccountTransferInterface, CategoryInterface, TransactionInterface } from "../dto/sync.dto";

export interface SyncPushRequest {
  accounts: AccountInterface[];
  categories: CategoryInterface[];
  accountTransactions: AccountTransferInterface[];
  transactions: TransactionInterface[];
}
