import { Link } from 'react-router-dom'
import { FolderOpen, Calendar } from 'lucide-react'
import type { Project } from '../lib/types'

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      to={`/projects/${project.id}`}
      className="block bg-card border border-border rounded-xl p-5 hover:shadow-md hover:border-primary/30 transition-all no-underline text-inherit"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 bg-primary-light rounded-lg">
          <FolderOpen className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{project.name}</h3>
          {project.description && (
            <p className="text-sm text-muted mt-1 line-clamp-2">{project.description}</p>
          )}
          <div className="flex items-center gap-1.5 mt-3 text-xs text-muted">
            <Calendar className="w-3.5 h-3.5" />
            {new Date(project.created_at).toLocaleDateString()}
          </div>
        </div>
      </div>
    </Link>
  )
}
