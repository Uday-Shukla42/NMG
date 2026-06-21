import { useState } from 'react'
import { api } from '../api'

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']

export default function MembersPanel({ board, onClose, onChanged }) {
  const [memberName, setMemberName] = useState('')
  const [memberEmail, setMemberEmail] = useState('')
  const [tagName, setTagName] = useState('')
  const [tagColor, setTagColor] = useState(COLORS[0])

  async function addMember(e) {
    e.preventDefault()
    if (!memberName.trim()) return
    const color = COLORS[board.members.length % COLORS.length]
    await api.createMember(board.id, { name: memberName.trim(), email: memberEmail.trim() || null, avatar_color: color })
    setMemberName('')
    setMemberEmail('')
    onChanged()
  }

  async function removeMember(id) {
    if (!confirm('Remove this member?')) return
    await api.deleteMember(id)
    onChanged()
  }

  async function addTag(e) {
    e.preventDefault()
    if (!tagName.trim()) return
    await api.createTag(board.id, { name: tagName.trim(), color: tagColor })
    setTagName('')
    onChanged()
  }

  async function removeTag(id) {
    if (!confirm('Remove this tag?')) return
    await api.deleteTag(id)
    onChanged()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-start justify-end z-50" onClick={onClose}>
      <div
        className="bg-white h-full w-full max-w-sm shadow-xl p-5 overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-semibold text-lg text-ink">Members & tags</h3>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-700 text-xl leading-none">×</button>
        </div>

        <section className="mb-8">
          <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Members</h4>
          <div className="flex flex-col gap-2 mb-3">
            {board.members.map((m) => (
              <div key={m.id} className="flex items-center justify-between bg-stone-50 rounded-lg px-3 py-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold text-white"
                    style={{ background: m.avatar_color }}
                  >
                    {m.name.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm text-ink">{m.name}</p>
                    {m.email && <p className="text-xs text-stone-400">{m.email}</p>}
                  </div>
                </div>
                <button onClick={() => removeMember(m.id)} className="text-stone-300 hover:text-red-500 text-sm">✕</button>
              </div>
            ))}
            {board.members.length === 0 && <p className="text-xs text-stone-400">No members yet.</p>}
          </div>
          <form onSubmit={addMember} className="flex flex-col gap-2">
            <input
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              placeholder="Name"
              className="text-sm border border-stone-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              placeholder="Email (optional, for due-date alerts)"
              className="text-sm border border-stone-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button type="submit" className="text-sm bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700">
              Add member
            </button>
          </form>
        </section>

        <section>
          <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Tags</h4>
          <div className="flex flex-wrap gap-2 mb-3">
            {board.tags.map((t) => (
              <span
                key={t.id}
                className="text-xs font-medium pl-2.5 pr-1.5 py-1 rounded-full text-white flex items-center gap-1.5"
                style={{ background: t.color }}
              >
                {t.name}
                <button onClick={() => removeTag(t.id)} className="hover:opacity-70">✕</button>
              </span>
            ))}
            {board.tags.length === 0 && <p className="text-xs text-stone-400">No tags yet.</p>}
          </div>
          <form onSubmit={addTag} className="flex flex-col gap-2">
            <input
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              placeholder="Tag name (e.g. bug)"
              className="text-sm border border-stone-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="flex gap-1.5">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setTagColor(c)}
                  className="w-6 h-6 rounded-full"
                  style={{ background: c, outline: tagColor === c ? '2px solid #0f172a' : 'none', outlineOffset: '2px' }}
                />
              ))}
            </div>
            <button type="submit" className="text-sm bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700">
              Add tag
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}
