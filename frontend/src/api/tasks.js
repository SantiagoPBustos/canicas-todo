const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

console.log('🔗 API URL:', API_URL);

export const getTasks = async () => {
  console.log('📡 Fetching tasks from:', `${API_URL}/tasks`);
  const response = await fetch(`${API_URL}/tasks`)
  console.log('📥 Response status:', response.status);
  if (!response.ok) throw new Error('Failed to fetch tasks')
  const data = await response.json();
  console.log('📦 Data received:', data);
  return data;
}

export const createTask = async (task) => {
  const response = await fetch(`${API_URL}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task)
  })
  if (!response.ok) throw new Error('Failed to create task')
  return response.json()
}

export const updateTask = async (id, updates) => {
  const response = await fetch(`${API_URL}/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  })
  if (!response.ok) throw new Error('Failed to update task')
  return response.json()
}

export const deleteTask = async (id) => {
  const response = await fetch(`${API_URL}/tasks/${id}`, {
    method: 'DELETE'
  })
  if (!response.ok) throw new Error('Failed to delete task')
  return response.json()
}
