import { Trash2, ChevronRight, ChevronLeft, User as UserIcon, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { Task, TaskStatus, TaskPriority } from '@/types'
import { cn } from '@/lib/utils'
import { Draggable } from '@hello-pangea/dnd'
import { useUsers } from '@/hooks/useTasks'

interface TaskCardProps {
  task: Task
  index: number
  onMove: (taskId: string, newStatus: TaskStatus) => void
  onDelete: (taskId: string) => void
  onUpdatePriority: (taskId: string, priority: TaskPriority) => void
  onAssignTask: (taskId: string, userId: string) => void
  isHighlighted?: boolean
}

const priorityColors = {
  LOW: 'bg-green-500',
  MEDIUM: 'bg-yellow-500',
  HIGH: 'bg-red-500',
}

const statusOrder: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE']

export function TaskCard({
  task,
  index,
  onMove,
  onDelete,
  onUpdatePriority,
  onAssignTask,
  isHighlighted
}: TaskCardProps) {
  const { data: users } = useUsers()
  const currentStatusIndex = statusOrder.indexOf(task.status)
  const canMoveRight = currentStatusIndex < statusOrder.length - 1
  const canMoveLeft = currentStatusIndex > 0

  const getInitials = (name: string) => {
    return name.charAt(0).toUpperCase()
  }

  const handleMoveRight = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (canMoveRight) {
      onMove(task.id, statusOrder[currentStatusIndex + 1])
    }
  }

  const handleMoveLeft = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (canMoveLeft) {
      onMove(task.id, statusOrder[currentStatusIndex - 1])
    }
  }

  const isOverdue = (() => {
    if (!task.dueDate || task.status === 'DONE') return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const dueDate = new Date(task.dueDate)
    dueDate.setHours(0, 0, 0, 0)
    return dueDate < today
  })()

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={cn(
            'mb-3 transition-all',
            isHighlighted && 'animate-flash ring-2 ring-primary',
            snapshot.isDragging && 'shadow-lg ring-2 ring-primary bg-card opacity-90',
            isOverdue && 'border-red-400 ring-1 ring-red-400'
          )}
        >
          <CardHeader className="p-4 pb-2">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-base font-medium">{task.title}</CardTitle>
              <div onMouseDown={(e) => e.stopPropagation()}>
                <select
                  value={task.priority}
                  onChange={(e) => onUpdatePriority(task.id, e.target.value as TaskPriority)}
                  className={cn(
                    'text-[10px] uppercase font-bold text-white rounded px-1.5 py-0.5 border-none cursor-pointer focus:ring-1 focus:ring-white/50',
                    priorityColors[task.priority]
                  )}
                  aria-label={`Change priority from ${task.priority}`}
                >
                  <option value="LOW" className="bg-white text-black">LOW</option>
                  <option value="MEDIUM" className="bg-white text-black">MEDIUM</option>
                  <option value="HIGH" className="bg-white text-black">HIGH</option>
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {task.description && (
              <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                {task.description}
              </p>
            )}

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div onMouseDown={(e) => e.stopPropagation()} className="relative group">
                  <select
                    value={task.assignee?.id || ''}
                    onChange={(e) => onAssignTask(task.id, e.target.value)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    aria-label="Assign task"
                  >
                    <option value="unassigned">Unassigned</option>
                    {users?.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name}
                      </option>
                    ))}
                  </select>
                  {task.assignee ? (
                    <div
                      className="h-7 w-7 rounded-full bg-primary flex items-center justify-center text-[10px] font-bold text-primary-foreground border-2 border-background ring-offset-background group-hover:ring-2 group-hover:ring-ring transition-all"
                      title={`Assigned to ${task.assignee.name}`}
                    >
                      {getInitials(task.assignee.name)}
                    </div>
                  ) : (
                    <div
                      className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-muted-foreground border-2 border-background ring-offset-background group-hover:ring-2 group-hover:ring-ring transition-all"
                      title="Unassigned"
                    >
                      <UserIcon className="h-4 w-4" />
                    </div>
                  )}
                </div>
                {task.assignee && (
                  <span className="text-xs text-muted-foreground">{task.assignee.name}</span>
                )}
              </div>

              {task.dueDate && (
                <div className={cn(
                  "flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded",
                  isOverdue ? "bg-red-100 text-red-600" : "bg-muted text-muted-foreground"
                )}>
                  <Calendar className="h-3 w-3" />
                  {formatDate(task.dueDate)}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-1" onMouseDown={(e) => e.stopPropagation()}>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => onDelete(task.id)}
                  aria-label="Delete task"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 disabled:opacity-30"
                  onClick={handleMoveLeft}
                  disabled={!canMoveLeft}
                  aria-label="Move left"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 disabled:opacity-30"
                  onClick={handleMoveRight}
                  disabled={!canMoveRight}
                  aria-label="Move right"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </Draggable>
  )
}
