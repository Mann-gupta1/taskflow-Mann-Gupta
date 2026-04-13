import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Plus, Trash2, Pencil } from 'lucide-react'
import { getProject, deleteProject, updateProject } from '../api/projects'
import { createTask, updateTask, deleteTask } from '../api/tasks'
import { useAuth } from '../hooks/useAuth'
import TaskCard from '../components/TaskCard'
import TaskModal, { type TaskFormData } from '../components/TaskModal'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import ErrorMessage from '../components/ErrorMessage'
import type { Task, ProjectWithTasks } from '../lib/types'

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user } = useAuth()

  const [showTaskModal, setShowTaskModal] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [showEditProject, setShowEditProject] = useState(false)
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')

  const { data: project, isLoading, error } = useQuery({
    queryKey: ['project', id],
    queryFn: () => getProject(id!),
    enabled: !!id,
  })

  const isOwner = project?.owner_id === user?.id

  const createTaskMutation = useMutation({
    mutationFn: (data: TaskFormData) =>
      createTask(id!, {
        title: data.title,
        description: data.description || undefined,
        priority: data.priority,
        assignee_id: data.assignee_id || undefined,
        due_date: data.due_date || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] })
      setShowTaskModal(false)
    },
  })

  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, data }: { taskId: string; data: Partial<TaskFormData> }) =>
      updateTask(taskId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] })
      setShowTaskModal(false)
      setEditingTask(null)
    },
  })

  // Optimistic status change
  const statusMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: string }) =>
      updateTask(taskId, { status }),
    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({ queryKey: ['project', id] })
      const previous = queryClient.getQueryData<ProjectWithTasks>(['project', id])

      queryClient.setQueryData<ProjectWithTasks>(['project', id], (old) => {
        if (!old) return old
        return {
          ...old,
          tasks: old.tasks.map((t) =>
            t.id === taskId ? { ...t, status: status as Task['status'] } : t
          ),
        }
      })

      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['project', id], context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] })
    },
  })

  const deleteTaskMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] })
    },
  })

  const deleteProjectMutation = useMutation({
    mutationFn: () => deleteProject(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      navigate('/projects')
    },
  })

  const updateProjectMutation = useMutation({
    mutationFn: (data: { name?: string; description?: string }) => updateProject(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] })
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      setShowEditProject(false)
    },
  })

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setShowTaskModal(true)
  }

  const handleDeleteTask = (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTaskMutation.mutate(taskId)
    }
  }

  const handleDeleteProject = () => {
    if (window.confirm('Delete this project and all its tasks? This cannot be undone.')) {
      deleteProjectMutation.mutate()
    }
  }

  const handleTaskSubmit = (data: TaskFormData) => {
    if (editingTask) {
      updateTaskMutation.mutate({ taskId: editingTask.id, data })
    } else {
      createTaskMutation.mutate(data)
    }
  }

  const handleOpenEditProject = () => {
    if (project) {
      setEditName(project.name)
      setEditDescription(project.description || '')
      setShowEditProject(true)
    }
  }

  if (isLoading) return <div className="max-w-6xl mx-auto px-4 py-8"><LoadingSpinner message="Loading project..." /></div>
  if (error) return <div className="max-w-6xl mx-auto px-4 py-8"><ErrorMessage message="Failed to load project." /></div>
  if (!project) return <div className="max-w-6xl mx-auto px-4 py-8"><ErrorMessage message="Project not found." /></div>

  const filteredTasks = statusFilter
    ? project.tasks.filter((t) => t.status === statusFilter)
    : project.tasks

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <button
        onClick={() => navigate('/projects')}
        className="flex items-center gap-1.5 text-sm text-muted hover:text-gray-900 mb-6 cursor-pointer bg-transparent border-0"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Projects
      </button>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          {showEditProject ? (
            <div className="space-y-3">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="block w-full px-3 py-2 border border-border rounded-lg text-lg font-bold focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="block w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                rows={2}
                placeholder="Project description"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => updateProjectMutation.mutate({ name: editName, description: editDescription })}
                  className="px-3 py-1.5 text-sm text-white bg-primary rounded-lg hover:bg-primary-hover cursor-pointer"
                >
                  Save
                </button>
                <button
                  onClick={() => setShowEditProject(false)}
                  className="px-3 py-1.5 text-sm text-muted border border-border rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
              {project.description && (
                <p className="text-sm text-muted mt-1">{project.description}</p>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {isOwner && !showEditProject && (
            <>
              <button
                onClick={handleOpenEditProject}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-muted border border-border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                onClick={handleDeleteProject}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-danger border border-red-200 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </>
          )}
          <button
            onClick={() => { setEditingTask(null); setShowTaskModal(true) }}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-hover rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { value: '', label: 'All' },
          { value: 'todo', label: 'To Do' },
          { value: 'in_progress', label: 'In Progress' },
          { value: 'done', label: 'Done' },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`px-3 py-1.5 text-sm rounded-lg border transition-colors cursor-pointer ${
              statusFilter === tab.value
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-muted border-border hover:border-primary/30'
            }`}
          >
            {tab.label}
            {tab.value === '' && ` (${project.tasks.length})`}
            {tab.value && ` (${project.tasks.filter((t) => t.status === tab.value).length})`}
          </button>
        ))}
      </div>

      {filteredTasks.length === 0 ? (
        <EmptyState
          title={statusFilter ? 'No matching tasks' : 'No tasks yet'}
          description={statusFilter ? 'Try changing the filter.' : 'Create your first task to get started.'}
          action={
            !statusFilter && (
              <button
                onClick={() => { setEditingTask(null); setShowTaskModal(true) }}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-hover rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Create Task
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              onStatusChange={(taskId, status) => statusMutation.mutate({ taskId, status })}
            />
          ))}
        </div>
      )}

      <TaskModal
        isOpen={showTaskModal}
        onClose={() => { setShowTaskModal(false); setEditingTask(null) }}
        onSubmit={handleTaskSubmit}
        task={editingTask}
        loading={createTaskMutation.isPending || updateTaskMutation.isPending}
      />
    </div>
  )
}
