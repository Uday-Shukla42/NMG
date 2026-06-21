import { useState } from 'react'

export default function BoardPicker({ boards, activeBoardId, onSelect, onCreate }) {
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    try {
      await onCreate(name.trim())
      setName('')
      setCreating(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={activeBoardId || ''}
        onChange={(e) => onSelect(Number(e.target.value))}
        className="text-sm border border-stone-200 rounded-lg px-3 py-2 bg-white text-ink focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        {boards.map((b) => (
          <option key={b.id} value={b.id}>{b.name}</option>
        ))}
      </select>

      {creating ? (
        <form onSubmit={submit} className="flex items-center gap-2">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Board name"
            className="text-sm border border-stone-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={busy}
            className="text-sm bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? 'Creating…' : 'Create'}
          </button>
          <button
            type="button"
            onClick={() => setCreating(false)}
            className="text-sm text-stone-500 px-2 py-2 hover:text-stone-700"
          >
            Cancel
          </button>
        </form>
      ) : (
        <button
          onClick={() => setCreating(true)}
          className="text-sm border border-stone-200 rounded-lg px-3 py-2 hover:bg-stone-50 text-ink"
        >
          + New board
        </button>
      )}
    </div>
  )
}
