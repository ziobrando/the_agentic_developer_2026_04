import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'

export default function Dashboard() {
  const bills = useLiveQuery(() => db.bills.toArray()) || []
  const incomes = useLiveQuery(() => db.income.toArray()) || []
  const accounts = useLiveQuery(() => db.accounts.toArray()) || []

  const totalBills = bills.reduce((sum, b) => sum + (b.amount || 0), 0)
  const unpaidBills = bills.filter(b => !b.isPaid)
  const totalIncome = incomes.reduce((sum, i) => sum + (i.amount || 0), 0)
  const totalBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0)

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Balance"
          value={formatCurrency(totalBalance)}
          color="blue"
        />
        <StatCard
          title="Monthly Income"
          value={formatCurrency(totalIncome)}
          color="green"
        />
        <StatCard
          title="Monthly Bills"
          value={formatCurrency(totalBills)}
          color="red"
        />
        <StatCard
          title="Unpaid Bills"
          value={unpaidBills.length}
          color="yellow"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Upcoming Bills</h3>
          {unpaidBills.length === 0 ? (
            <p className="text-gray-500">No unpaid bills</p>
          ) : (
            <ul className="space-y-2">
              {unpaidBills.slice(0, 5).map(bill => (
                <li key={bill.id} className="flex justify-between text-sm">
                  <span>{bill.name}</span>
                  <span className="font-medium">{formatCurrency(bill.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Account Balances</h3>
          {accounts.length === 0 ? (
            <p className="text-gray-500">No accounts added</p>
          ) : (
            <ul className="space-y-2">
              {accounts.map(account => (
                <li key={account.id} className="flex justify-between text-sm">
                  <span>{account.name}</span>
                  <span className="font-medium">{formatCurrency(account.balance)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, color }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    red: 'bg-red-50 text-red-700',
    yellow: 'bg-yellow-50 text-yellow-700',
  }

  return (
    <div className={`rounded-lg p-4 ${colors[color]}`}>
      <p className="text-sm opacity-75">{title}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  )
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-EU', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}
