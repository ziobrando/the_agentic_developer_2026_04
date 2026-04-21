import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'

const accountTypes = ['checking', 'savings', 'credit-card', 'investment', 'other']

export default function Accounts() {
  const accounts = useLiveQuery(() => db.accounts.toArray()) || []
  const familyMembers = useLiveQuery(() => db.familyMembers.toArray()) || []
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const handleAdd = async (data) => {
    await db.accounts.add({ ...data, lastUpdated: new Date().toISOString() })
    setIsAdding(false)
  }

  const handleUpdate = async (id, data) => {
    await db.accounts.update(id, { ...data, lastUpdated: new Date().toISOString() })
    setEditingId(null)
  }

  const handleDelete = async (id) => {
    await db.accounts.delete(id)
  }

  const totalBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0)

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Accounts</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
        >
          Add Account
        </button>
      </div>

      <div className="bg-purple-50 rounded-lg p-4 mb-6">
        <p className="text-sm text-purple-700">Total Balance</p>
        <p className="text-3xl font-bold text-purple-800">{formatCurrency(totalBalance)}</p>
      </div>

      {isAdding && (
        <AccountForm
          familyMembers={familyMembers}
          onSubmit={handleAdd}
          onCancel={() => setIsAdding(false)}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map(account => (
          editingId === account.id ? (
            <div key={account.id} className="bg-white rounded-lg shadow p-4">
              <AccountForm
                account={account}
                familyMembers={familyMembers}
                onSubmit={(data) => handleUpdate(account.id, data)}
                onCancel={() => setEditingId(null)}
              />
            </div>
          ) : (
            <div key={account.id} className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-gray-800">{account.name}</h3>
                  <p className="text-sm text-gray-500 capitalize">{account.type}</p>
                </div>
                <span className={`text-xl font-bold ${account.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(account.balance)}
                </span>
              </div>
              {account.ownerId && (
                <p className="text-sm text-gray-500 mb-2">
                  Owner: {familyMembers.find(m => m.id === account.ownerId)?.name || 'Unknown'}
                </p>
              )}
              <p className="text-xs text-gray-400 mb-3">
                Updated: {new Date(account.lastUpdated).toLocaleDateString()}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingId(account.id)}
                  className="text-sm text-blue-600 hover:underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(account.id)}
                  className="text-sm text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          )
        ))}
      </div>

      {accounts.length === 0 && (
        <p className="text-center text-gray-500 py-8">No accounts added yet</p>
      )}

      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h3 className="font-semibold text-gray-700 mb-4">Family Members</h3>
        <FamilyMemberManager />
      </div>
    </div>
  )
}

function FamilyMemberManager() {
  const members = useLiveQuery(() => db.familyMembers.toArray()) || []
  const [newName, setNewName] = useState('')

  const handleAdd = async (e) => {
    e.preventDefault()
    if (newName.trim()) {
      await db.familyMembers.add({
        name: newName.trim(),
        color: `#${Math.floor(Math.random()*16777215).toString(16)}`,
      })
      setNewName('')
    }
  }

  const handleDelete = async (id) => {
    await db.familyMembers.delete(id)
  }

  return (
    <div>
      <form onSubmit={handleAdd} className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Add family member"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="border rounded px-3 py-2 flex-1"
        />
        <button
          type="submit"
          className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
        >
          Add
        </button>
      </form>
      <div className="flex flex-wrap gap-2">
        {members.map(member => (
          <span
            key={member.id}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm"
            style={{ backgroundColor: member.color + '20', color: member.color }}
          >
            {member.name}
            <button
              onClick={() => handleDelete(member.id)}
              className="hover:opacity-70"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  )
}

function AccountForm({ account, familyMembers, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: account?.name || '',
    type: account?.type || 'checking',
    balance: account?.balance || '',
    ownerId: account?.ownerId || '',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      ...formData,
      balance: parseFloat(formData.balance),
      ownerId: formData.ownerId ? parseInt(formData.ownerId) : null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded-lg mb-4">
      <div className="grid grid-cols-1 gap-4">
        <input
          type="text"
          placeholder="Account name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="border rounded px-3 py-2"
          required
        />
        <select
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          className="border rounded px-3 py-2"
        >
          {accountTypes.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Balance"
          value={formData.balance}
          onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
          className="border rounded px-3 py-2"
          step="0.01"
          required
        />
        {familyMembers.length > 0 && (
          <select
            value={formData.ownerId}
            onChange={(e) => setFormData({ ...formData, ownerId: e.target.value })}
            className="border rounded px-3 py-2"
          >
            <option value="">Select owner</option>
            {familyMembers.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        )}
      </div>
      <div className="flex gap-2 mt-4">
        <button
          type="submit"
          className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
        >
          {account ? 'Update' : 'Add'} Account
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
