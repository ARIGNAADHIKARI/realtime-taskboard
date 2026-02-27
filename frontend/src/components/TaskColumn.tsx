import { TaskCard } from './TaskCard'
import type { Task, TaskStatus, TaskPriority } from '@/types'
import { Droppable } from '@hello-pangea/dnd'

interface TaskColumnProps {
  title: string
  status: TaskStatus
  tasks: Task[]
  onMoveTask: (taskId: string, newStatus: TaskStatus) => void
  onDeleteTask: (taskId: string) => void
  onUpdatePriority: (taskId: string, priority: TaskPriority) => void
  onAssignTask: (taskId: string, userId: string) => void
  highlightedTaskId?: string | null
}

const columnColors = {
  TODO: 'bg-indigo-50',
  IN_PROGRESS: 'bg-amber-50',
  DONE: 'bg-teal-50',
}

export function TaskColumn({
  title,
  status,
  tasks,
  onMoveTask,
  onDeleteTask,
  onUpdatePriority,
  onAssignTask,
  highlightedTaskId,
}: TaskColumnProps) {
  const filteredTasks = tasks.filter((task) => task.status === status)

  return (
    <div className={`flex flex-col rounded-lg p-4 min-h-[500px] ${columnColors[status]}`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-lg text-slate-700">{title}</h2>
        <span className="bg-white/50 px-2 py-0.5 rounded text-sm font-medium text-slate-600">
          {filteredTasks.length}
        </span>
      </div>

      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 transition-colors rounded-md ${snapshot.isDraggingOver ? 'bg-white/30' : ''
              }`}
          >
            <div className="min-h-[10px]">
              {filteredTasks.map((task, index) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={index}
                  onMove={onMoveTask}
                  onDelete={onDeleteTask}
                  onUpdatePriority={onUpdatePriority}
                  onAssignTask={onAssignTask}
                  isHighlighted={task.id === highlightedTaskId}
                />
              ))}
              {provided.placeholder}
            </div>
          </div>
        )}
      </Droppable>
    </div>
  )
}
