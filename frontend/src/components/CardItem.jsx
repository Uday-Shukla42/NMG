function formatDate(dateStr) {
  if (!dateStr) return null
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function CardItem({ card, onClick }) {
  function handleDragStart(e) {
    e.dataTransfer.setData('text/card-id', String(card.id))
    e.currentTarget.classList.add('card-dragging')
  }

  function handleDragEnd(e) {
    e.currentTarget.classList.remove('card-dragging')
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={onClick}
      className="bg-white rounded-lg border border-stone-200 p-3 cursor-pointer hover:border-indigo-300 hover:shadow-sm transition-all"
    >
      {card.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-1.5">
          {card.tags.map((t) => (
            <span
              key={t.id}
              className="text-[10px] font-medium px-1.5 py-0.5 rounded text-white"
              style={{ background: t.color }}
            >
              {t.name}
            </span>
          ))}
        </div>
      )}

      <p className="text-sm text-ink leading-snug">{card.title}</p>

      <div className="flex items-center justify-between mt-2">
        {card.due_date ? (
          <span
            className={`text-[11px] px-1.5 py-0.5 rounded font-medium ${
              card.is_overdue ? 'bg-red-100 text-red-600' : 'bg-stone-100 text-stone-500'
            }`}
          >
            {card.is_overdue ? '⚠ ' : ''}
            {formatDate(card.due_date)}
          </span>
        ) : <span />}

        {card.member && (
          <span
            className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold text-white"
            style={{ background: card.member.avatar_color }}
            title={card.member.name}
          >
            {card.member.name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
    </div>
  )
}
