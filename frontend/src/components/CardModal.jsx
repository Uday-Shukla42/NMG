import { useEffect, useState } from 'react'
import { api } from '../api'

export default function CardModal({ card: initialCard, members, tags, onClose, onChanged }) {
  const [card, setCard] = useState(initialCard)
  const [title, setTitle] = useState(initialCard.title)
  const [description, setDescription] = useState(initialCard.description || '')
  const [dueDate, setDueDate] = useState(initialCard.due_date ? initialCard.due_date.slice(0, 10) : '')
  const [commentBody, setCommentBody] = useState('')
  const [saving, setSaving] = useState(false)

  const cardTagIds = new Set((card.tags || []).map((t) => t.id))

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function saveField(patch) {
    setSaving(true)
    try {
      const updated = await api.updateCard(card.id, patch)
      setCard((prev) => ({ ...prev, ...updated }))
      onChanged()
    } finally {
      setSaving(false)
    }
  }

  async function toggleTag(tagId) {
    if (cardTagIds.has(tagId)) {
      const updated = await api.detachTag(card.id, tagId)
      setCard((prev) => ({ ...prev, tags: updated.tags }))
    } else {
      const updated = await api.attachTag(card.id, tagId)
      setCard((prev) => ({ ...prev, tags: updated.tags }))
    }
    onChanged()
  }

  async function handleAssign(e) {
    const memberId = e.target.value ? Number(e.target.value) : null
    const updated = await api.updateCard(card.id, { member_id: memberId })
    setCard((prev) => ({ ...prev, ...updated }))
    onChanged()
  }

  async function handleDelete() {
    if (!confirm('Delete this card?')) return
    await api.deleteCard(card.id)
    onChanged()
    onClose()
  }

  async function handleAddComment(e) {
    e.preventDefault()
    if (!commentBody.trim()) return
    const comment = await api.createComment(card.id, { body: commentBody.trim() })
    setCard((prev) => ({ ...prev, comments: [comment, ...(prev.comments || [])] }))
    setCommentBody('')
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-start justify-center pt-16 px-4 z-50" onClick={onClose}>
      <div
        className="bg-white rounded-2xl w-full max-w-xl max-h-[80vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-stone-100 flex items-start justify-between gap-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => title.trim() && title !== card.title && saveField({ title: title.trim() })}
            className="font-display text-lg font-semibold text-ink w-full focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-1 -mx-1"
          />
          <button onClick={onClose} className="text-stone-400 hover:text-stone-700 text-xl leading-none">×</button>
        </div>

        <div className="p-5 flex flex-col gap-5">
          <div>
            <label className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => description !== (card.description || '') && saveField({ description })}
              rows={3}
              placeholder="Add a description…"
              className="w-full mt-1.5 text-sm border border-stone-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Member</label>
              <select
                value={card.member_id || ''}
                onChange={handleAssign}
                className="w-full mt-1.5 text-sm border border-stone-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Due date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                onBlur={() => saveField({ due_date: dueDate || null })}
                className="w-full mt-1.5 text-sm border border-stone-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Tags</label>
            <div className="flex flex-wrap gap-2 mt-1.5">
              {tags.map((t) => {
                const active = cardTagIds.has(t.id)
                return (
                  <button
                    key={t.id}
                    onClick={() => toggleTag(t.id)}
                    className="text-xs font-medium px-2.5 py-1 rounded-full border transition-all"
                    style={
                      active
                        ? { background: t.color, borderColor: t.color, color: 'white' }
                        : { borderColor: '#e7e5e4', color: '#78716c' }
                    }
                  >
                    {t.name}
                  </button>
                )
              })}
              {tags.length === 0 && <span className="text-xs text-stone-400">No tags yet — add some from Members & tags.</span>}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Comments</label>
            <form onSubmit={handleAddComment} className="flex gap-2 mt-1.5">
              <input
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="Write a comment…"
                className="flex-1 text-sm border border-stone-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button type="submit" className="text-sm bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700">
                Post
              </button>
            </form>
            <div className="flex flex-col gap-2 mt-3">
              {(card.comments || []).map((c) => (
                <div key={c.id} className="text-sm bg-stone-50 rounded-lg px-3 py-2">
                  <span className="text-stone-400 text-xs">{c.member?.name || 'Someone'}</span>
                  <p className="text-ink">{c.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
            <span className="text-xs text-stone-400">{saving ? 'Saving…' : 'Saved'}</span>
            <button onClick={handleDelete} className="text-sm text-red-500 hover:text-red-700">
              Delete card
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
