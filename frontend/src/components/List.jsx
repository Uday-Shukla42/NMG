import { useState } from 'react'
import { api } from '../api'
import CardItem from './CardItem.jsx'

export default function List({ list, members, tags, onMoveCard, onCardClick, onChanged }) {
  const [dragOver, setDragOver] = useState(false)
  const [addingCard, setAddingCard] = useState(false)
  const [title, setTitle] = useState('')

  function handleDragOver(e) {
    e.preventDefault()
    setDragOver(true)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    const cardId = Number(e.dataTransfer.getData('text/card-id'))
    if (!cardId) return
    onMoveCard(cardId, list.id, list.cards.length)
  }

  async function handleAddCard(e) {
    e.preventDefault()
    if (!title.trim()) return
    await api.createCard(list.id, { title: title.trim() })
    setTitle('')
    setAddingCard(false)
    onChanged()
  }

  async function handleDeleteList() {
    if (!confirm(`Delete list "${list.name}" and all its cards?`)) return
    await api.deleteList(list.id)
    onChanged()
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={`w-72 shrink-0 rounded-xl bg-stone-100/70 border border-stone-200 p-3 flex flex-col max-h-[calc(100vh-220px)] ${
        dragOver ? 'list-dropzone-active' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-2 px-1">
        <h3 className="font-display font-semibold text-sm text-ink">{list.name}</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-stone-400">{list.cards.length}</span>
          <button onClick={handleDeleteList} className="text-stone-300 hover:text-red-500 text-xs" title="Delete list">
            ✕
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 overflow-y-auto pr-1">
        {list.cards.map((card) => (
          <CardItem
            key={card.id}
            card={card}
            members={members}
            onClick={() => onCardClick(card)}
          />
        ))}
      </div>

      {addingCard ? (
        <form onSubmit={handleAddCard} className="mt-2">
          <textarea
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Card title"
            rows={2}
            className="w-full text-sm border border-stone-200 rounded-lg px-3 py-2 mb-2 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <div className="flex gap-2">
            <button type="submit" className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700">
              Add
            </button>
            <button type="button" onClick={() => setAddingCard(false)} className="text-sm text-stone-500 px-2 py-1.5">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setAddingCard(true)}
          className="mt-2 text-sm text-stone-500 hover:text-ink hover:bg-stone-200/60 rounded-lg px-2 py-1.5 text-left"
        >
          + Add a card
        </button>
      )}
    </div>
  )
}
