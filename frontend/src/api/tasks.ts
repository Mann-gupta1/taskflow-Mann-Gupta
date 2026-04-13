import client from './client'
import type { Task } from '../lib/types'

export async function getTasks(projectId: string, filters?: { status?: string; assignee?: string }): Promise<Task[]> {
  const params = new URLSearchParams()
  if (filters?.status) params.set('status', filters.status)
  if (filters?.assignee) params.set('assignee', filters.assignee)
  const { data } = await client.get<{ tasks: Task[] }>(`/projects/${projectId}/tasks?${params}`)
  return data.tasks
}

export async function createTask(projectId: string, payload: {
  title: string
  description?: string
  priority?: string
  assignee_id?: string
  due_date?: string
}): Promise<Task> {
  const { data } = await client.post<Task>(`/projects/${projectId}/tasks`, payload)
  return data
}

export async function updateTask(taskId: string, payload: {
  title?: string
  description?: string
  status?: string
  priority?: string
  assignee_id?: string
  due_date?: string
}): Promise<Task> {
  const { data } = await client.patch<Task>(`/tasks/${taskId}`, payload)
  return data
}

export async function deleteTask(taskId: string): Promise<void> {
  await client.delete(`/tasks/${taskId}`)
}
