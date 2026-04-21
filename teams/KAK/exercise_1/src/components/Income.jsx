import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'

const frequencies = ['weekly', 'bi-weekly', 'monthly', 'yearly']

export default function Income() {
  const incomes = useLiveQuery(() => db.income.toArray()) || []
  const familyMembers = useLiveQuery(() => db.familyMembers.toArray()) || []
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const handleAdd = async (data) => {
    await db.income.add(data)
    setIsAdding(false)
  }

  const handleUpdate = async (id, data) => {
    await db.income.update(id, data)
    setEditingId(null)
  }

  const handleDelete = async (id) => {
    await db.income.delete(id)
  }

  const totalMonthly = incomes.reduce((sum, i) => {
    const amount = i.amount || 0
    switch (i.frequency) {
      case 'weekly': return sum + amount * 4
      case 'bi-weekly': return sum + amount * 2
      case 'monthly': return sum + amount
      case 'yearly': return sum + amount / 12
      default: return sum + amount
    }
  }, 0)

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Income</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
        >
          Add Income
        </button>
      </div>

      <div className="bg-green-50 rounded-lg p-4 mb-6">
        <p className="text-sm text-green-700">Estimated Monthly Income</p>
        <p className="text-3xl font-bold text-green-800">{formatCurrency(totalMonthly)}</p>
      </div>

      {isAdding && (
        <IncomeForm
          familyMembers={familyMembers}
          onSubmit={handleAdd}
          onCancel={() => setIsAdding(false)}
        />
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Source</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Amount</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Frequency</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Next Pay Date</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {incomes.map(income => (
              editingId === income.id ? (
                <tr key={income.id}>
                  <td colSpan="5" className="p-4">
                    <IncomeForm
                      income={income}
                      familyMembers={familyMembers}
                      onSubmit={(data) => handleUpdate(income.id, data)}
                      onCancel={() => setEditingId(null)}
                    />
                  </td>
                </tr>
              ) : (
                <tr key={income.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{income.source}</td>
                  <td className="px-4 py-3">{formatCurrency(income.amount)}</td>
                  <td className="px-4 py-3 capitalize">{income.frequency}</td>
                  <td className="px-4 py-3">{income.nextPayDate}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setEditingId(income.id)}
                      className="text-blue-600 hover:underline mr-2"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(income.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              )
            ))}
          </tbody>
        </table>
        {incomes.length === 0 && (
          <p className="text-center text-gray-500 py-8">No income sources added yet</p>
        )}
      </div>
    </div>
  )
}

function IncomeForm({ income, familyMembers, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    source: income?.source || '',
    amount: income?.amount || '',
    frequency: income?.frequency || 'monthly',
    nextPayDate: income?.nextPayDate || '',
    familyMemberId: income?.familyMemberId || '',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded-lg mb-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <input
          type="text"
          placeholder="Income source"
          value={formData.source}
          onChange={(e) => setFormData({ ...formData, source: e.target.value })}
          className="border rounded px-3 py-2"
          required
        />
        <input
          type="number"
          placeholder="Amount"
          value={formData.amount}
          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
          className="border rounded px-3 py-2"
          step="0.01"
          required
        />
        <select
          value={formData.frequency}
          onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
          className="border rounded px-3 py-2"
        >
          {frequencies.map(f => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
        <input
          type="date"
          value={formData.nextPayDate}
          onChange={(e) => setFormData({ ...formData, nextPayDate: e.target.value })}
          className="border rounded px-3 py-2"
        />
        {familyMembers.length > 0 && (
          <select
            value={formData.familyMemberId}
            onChange={(e) => setFormData({ ...formData, familyMemberId: e.target.value })}
            className="border rounded px-3 py-2"
          >
            <option value="">Select family member</option>
            {familyMembers.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        )}
      </div>
      <div className="flex gap-2 mt-4">
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          {income ? 'Update' : 'Add'} Income
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-EU', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}
