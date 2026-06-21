import { useEffect, useState } from 'react'
import { api } from './api'
import BoardPicker from './components/BoardPicker.jsx'
import Board from './components/Board.jsx'

export default function App() {
  const [boards, setBoards] = useState([])
  const [activeBoardId, setActiveBoardId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.listBoards()
      .then((data) => {
        setBoards(data)
        if (data.length > 0) setActiveBoardId(data[0].id)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleCreateBoard(name) {
    const board = await api.createBoard({ name })
    setBoards((prev) => [board, ...prev])
    setActiveBoardId(board.id)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-stone-400 font-body">
        Loading boards…
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-center px-6">
        <p className="font-display text-xl text-ink">Can't reach the API</p>
        <p className="text-stone-500 max-w-md">
          {error}. Check that the Laravel backend is running and{' '}
          <code className="bg-stone-100 px-1.5 py-0.5 rounded text-sm">VITE_API_URL</code> points at it.
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-stone-200 bg-white">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <span className="text-white font-display font-bold text-sm">F</span>
            </div>
            <h1 className="font-display font-semibold text-lg text-ink">Forge Kanban</h1>
          </div>
          <BoardPicker
            boards={boards}
            activeBoardId={activeBoardId}
            onSelect={setActiveBoardId}
            onCreate={handleCreateBoard}
          />
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto">
        {activeBoardId ? (
          <Board boardId={activeBoardId} key={activeBoardId} />
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 py-32 text-center px-6">
            <p className="font-display text-xl text-ink">No boards yet</p>
            <p className="text-stone-500">Create your first board to start adding lists and cards.</p>
          </div>
        )}
      </main>
    </div>
  )
}
