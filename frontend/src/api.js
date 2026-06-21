const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    ...options,
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const message = body.message || `Request failed: ${res.status}`
    throw new Error(message)
  }

  if (res.status === 204) return null
  return res.json()
}

export const api = {
  // Boards
  listBoards: () => request('/boards'),
  getBoard: (id) => request(`/boards/${id}`),
  createBoard: (data) => request('/boards', { method: 'POST', body: JSON.stringify(data) }),
  updateBoard: (id, data) => request(`/boards/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteBoard: (id) => request(`/boards/${id}`, { method: 'DELETE' }),

  // Lists
  createList: (boardId, data) => request(`/boards/${boardId}/lists`, { method: 'POST', body: JSON.stringify(data) }),
  updateList: (id, data) => request(`/lists/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteList: (id) => request(`/lists/${id}`, { method: 'DELETE' }),

  // Members
  createMember: (boardId, data) => request(`/boards/${boardId}/members`, { method: 'POST', body: JSON.stringify(data) }),
  deleteMember: (id) => request(`/members/${id}`, { method: 'DELETE' }),

  // Tags
  createTag: (boardId, data) => request(`/boards/${boardId}/tags`, { method: 'POST', body: JSON.stringify(data) }),
  deleteTag: (id) => request(`/tags/${id}`, { method: 'DELETE' }),

  // Cards
  createCard: (listId, data) => request(`/lists/${listId}/cards`, { method: 'POST', body: JSON.stringify(data) }),
  updateCard: (id, data) => request(`/cards/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  moveCard: (id, data) => request(`/cards/${id}/move`, { method: 'POST', body: JSON.stringify(data) }),
  deleteCard: (id) => request(`/cards/${id}`, { method: 'DELETE' }),
  attachTag: (cardId, tagId) => request(`/cards/${cardId}/tags`, { method: 'POST', body: JSON.stringify({ tag_id: tagId }) }),
  detachTag: (cardId, tagId) => request(`/cards/${cardId}/tags/${tagId}`, { method: 'DELETE' }),

  // Comments
  createComment: (cardId, data) => request(`/cards/${cardId}/comments`, { method: 'POST', body: JSON.stringify(data) }),
  deleteComment: (id) => request(`/comments/${id}`, { method: 'DELETE' }),
}
