import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'

const frequencies = ['one-time', 'weekly', 'monthly', 'yearly']
const categories = ['utilities', 'rent', 'insurance', 'subscriptions', 'other']

export default function Bills() {
  const bills = useLiveQuery(() => db.bills.toArray()) || []
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const handleAdd = async (data) => {
    await db.bills.add(data)
    setIsAdding(false)
  }

  const handleUpdate = async (id, data) => {
    await db.bills.update(id, data)
    setEditingId(null)
  }

  const handleDelete = async (id) => {
    await db.bills.delete(id)
  }

  const togglePaid = async (bill) => {
    await db.bills.update(bill.id, { isPaid: !bill.isPaid })
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Bills</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Add Bill
        </button>
      </div>

      {isAdding && (
        <BillForm
          onSubmit={handleAdd}
          onCancel={() => setIsAdding(false)}
        />
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Name</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Amount</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Due Date</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Frequency</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Category</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {bills.map(bill => (
              editingId === bill.id ? (
                <tr key={bill.id}>
                  <td colSpan="7" className="p-4">
                    <BillForm
                      bill={bill}
                      onSubmit={(data) => handleUpdate(bill.id, data)}
                      onCancel={() => setEditingId(null)}
                    />
                  </td>
                </tr>
              ) : (
                <tr key={bill.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{bill.name}</td>
                  <td className="px-4 py-3">{formatCurrency(bill.amount)}</td>
                  <td className="px-4 py-3">{bill.dueDate}</td>
                  <td className="px-4 py-3 capitalize">{bill.frequency}</td>
                  <td className="px-4 py-3 capitalize">{bill.category}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => togglePaid(bill)}
                      className={`px-2 py-1 rounded text-sm ${
                        bill.isPaid
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {bill.isPaid ? 'Paid' : 'Unpaid'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setEditingId(bill.id)}
                      className="text-blue-600 hover:underline mr-2"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(bill.id)}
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
        {bills.length === 0 && (
          <p className="text-center text-gray-500 py-8">No bills added yet</p>
        )}
      </div>
    </div>
  )
}

function BillForm({ bill, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: bill?.name || '',
    amount: bill?.amount || '',
    dueDate: bill?.dueDate || '',
    frequency: bill?.frequency || 'monthly',
    category: bill?.category || 'other',
    isPaid: bill?.isPaid || false,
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
          placeholder="Bill name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
        <input
          type="date"
          value={formData.dueDate}
          onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
          className="border rounded px-3 py-2"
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
        <select
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          className="border rounded px-3 py-2"
        >
          {categories.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="flex gap-2 mt-4">
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {bill ? 'Update' : 'Add'} Bill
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
