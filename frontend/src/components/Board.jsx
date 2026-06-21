import { useEffect, useState, useCallback } from 'react'
import { api } from '../api'
import List from './List.jsx'
import CardModal from './CardModal.jsx'
import MembersPanel from './MembersPanel.jsx'

export default function Board({ boardId }) {
  const [board, setBoard] = useState(null)
  const [activeCard, setActiveCard] = useState(null)
  const [showMembers, setShowMembers] = useState(false)
  const [newListName, setNewListName] = useState('')
  const [addingList, setAddingList] = useState(false)

  const refresh = useCallback(() => {
    return api.getBoard(boardId).then(setBoard)
  }, [boardId])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function handleAddList(e) {
    e.preventDefault()
    if (!newListName.trim()) return
    await api.createList(boardId, { name: newListName.trim() })
    setNewListName('')
    setAddingList(false)
    refresh()
  }

  async function handleMoveCard(cardId, toListId, toPosition) {
    // optimistic update
    setBoard((prev) => {
      if (!prev) return prev
      const lists = prev.lists.map((l) => ({ ...l, cards: [...l.cards] }))
      let moving
      for (const l of lists) {
        const idx = l.cards.findIndex((c) => c.id === cardId)
        if (idx !== -1) {
          ;[moving] = l.cards.splice(idx, 1)
          break
        }
      }
      if (!moving) return prev
      const target = lists.find((l) => l.id === toListId)
      moving.list_id = toListId
      target.cards.splice(toPosition, 0, moving)
      return { ...prev, lists }
    })

    try {
      await api.moveCard(cardId, { list_id: toListId, position: toPosition })
    } catch {
      refresh()
    }
  }

  if (!board) {
    return <div className="px-6 py-10 text-stone-400">Loading board…</div>
  }

  return (
    <div className="px-6 py-6">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">{board.name}</h2>
          {board.description && <p className="text-stone-500 text-sm mt-1">{board.description}</p>}
        </div>
        <button
          onClick={() => setShowMembers(true)}
          className="text-sm border border-stone-200 bg-white rounded-lg px-3 py-2 hover:bg-stone-50 flex items-center gap-2"
        >
          <span className="flex -space-x-2">
            {board.members.slice(0, 4).map((m) => (
              <span
                key={m.id}
                className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-semibold text-white"
                style={{ background: m.avatar_color }}
                title={m.name}
              >
                {m.name.charAt(0).toUpperCase()}
              </span>
            ))}
          </span>
          Members & tags
        </button>
      </div>

      <div className="flex gap-4 items-start overflow-x-auto pb-6">
        {board.lists.map((list) => (
          <List
            key={list.id}
            list={list}
            members={board.members}
            tags={board.tags}
            onMoveCard={handleMoveCard}
            onCardClick={setActiveCard}
            onChanged={refresh}
          />
        ))}

        <div className="w-72 shrink-0">
          {addingList ? (
            <form onSubmit={handleAddList} className="bg-white border border-stone-200 rounded-xl p-3">
              <input
                autoFocus
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="List name"
                className="w-full text-sm border border-stone-200 rounded-lg px-3 py-2 mb-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex gap-2">
                <button type="submit" className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700">
                  Add list
                </button>
                <button type="button" onClick={() => setAddingList(false)} className="text-sm text-stone-500 px-2 py-1.5">
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setAddingList(true)}
              className="w-full text-sm text-stone-500 border border-dashed border-stone-300 rounded-xl px-3 py-3 hover:bg-white hover:text-ink"
            >
              + Add a list
            </button>
          )}
        </div>
      </div>

      {activeCard && (
        <CardModal
          card={activeCard}
          members={board.members}
          tags={board.tags}
          onClose={() => setActiveCard(null)}
          onChanged={() => {
            refresh()
          }}
        />
      )}

      {showMembers && (
        <MembersPanel
          board={board}
          onClose={() => setShowMembers(false)}
          onChanged={refresh}
        />
      )}
    </div>
  )
}
