import Dexie from 'dexie'

export const db = new Dexie('FinanceApp')

db.version(1).stores({
  bills: '++id, name, amount, dueDate, frequency, category, isPaid, familyMemberId',
  income: '++id, source, amount, frequency, nextPayDate, familyMemberId',
  accounts: '++id, name, type, balance, ownerId, lastUpdated',
  familyMembers: '++id, name, color',
})

export const { bills, income, accounts, familyMembers } = db
