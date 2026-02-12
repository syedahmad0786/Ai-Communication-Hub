'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import {
  CheckCircle2,
  Circle,
  Trash2,
  Calendar,
  AlertCircle,
} from 'lucide-react'
import { useState } from 'react'

/**
 * Todo List Component
 * Displays auto-generated daily/weekly tasks from:
 * - Email action items
 * - Message summaries
 * - Meeting notes
 * - User-created tasks
 * 
 * Features:
 * - Priority-based sorting
 * - Completion tracking
 * - Due date management
 * - Task deletion
 */
interface Task {
  id: string
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  dueDate: string
  completed: boolean
  source: 'email' | 'slack' | 'meeting' | 'manual'
  relatedMessage?: string
}

// Mock data for demonstration
const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Review Q1 Goals Feedback',
    description: 'Provide feedback on John Smith\'s Q1 goals proposal',
    priority: 'high',
    dueDate: 'Today',
    completed: false,
    source: 'email',
    relatedMessage: 'Project Update - Q1 Goals',
  },
  {
    id: '2',
    title: 'Design Review Meeting',
    description: 'Conduct design review for new product features',
    priority: 'high',
    dueDate: 'Tomorrow',
    completed: false,
    source: 'meeting',
  },
  {
    id: '3',
    title: 'Stakeholder Feedback Collection',
    description: 'Gather feedback from key stakeholders on product strategy',
    priority: 'high',
    dueDate: 'Friday',
    completed: false,
    source: 'email',
    relatedMessage: 'Meeting Notes - Product Strategy',
  },
  {
    id: '4',
    title: 'Implement PDF Export Feature',
    description: 'Add PDF export functionality to reports module',
    priority: 'medium',
    dueDate: 'Next Week',
    completed: false,
    source: 'email',
    relatedMessage: 'Feature Request - Export to PDF',
  },
  {
    id: '5',
    title: 'Update Campaign Analytics Dashboard',
    description: 'Incorporate latest Q1 campaign metrics into dashboard',
    priority: 'medium',
    dueDate: 'Next Week',
    completed: true,
    source: 'slack',
  },
]

const priorityConfig = {
  high: { label: 'High', color: 'bg-red-100 text-red-700' },
  medium: { label: 'Medium', color: 'bg-yellow-100 text-yellow-700' },
  low: { label: 'Low', color: 'bg-green-100 text-green-700' },
}

const sourceConfig = {
  email: { label: 'Email', color: 'bg-blue-100 text-blue-700' },
  slack: { label: 'Slack', color: 'bg-purple-100 text-purple-700' },
  meeting: { label: 'Meeting', color: 'bg-orange-100 text-orange-700' },
  manual: { label: 'Manual', color: 'bg-gray-100 text-gray-700' },
}

export function TodoList() {
  const [tasks, setTasks] = useState<Task[]>(mockTasks)

  // Toggle task completion
  const toggleTask = (id: string) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
  }

  // Delete task
  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id))
  }

  // Sort tasks: incomplete first, then by priority
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1
    }
    const priorityOrder = { high: 0, medium: 1, low: 2 }
    return priorityOrder[a.priority] - priorityOrder[b.priority]
  })

  // Count stats
  const completedCount = tasks.filter(t => t.completed).length
  const totalCount = tasks.length

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Total Tasks</p>
          <p className="text-2xl font-bold">{totalCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Completed</p>
          <p className="text-2xl font-bold text-green-600">{completedCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Remaining</p>
          <p className="text-2xl font-bold text-orange-600">{totalCount - completedCount}</p>
        </Card>
      </div>

      {/* Task List */}
      <div className="space-y-2">
        {sortedTasks.length === 0 ? (
          <Card className="p-8 text-center">
            <CheckCircle2 className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
            <p className="text-muted-foreground">No tasks to display</p>
          </Card>
        ) : (
          sortedTasks.map((task) => (
            <Card
              key={task.id}
              className={cn(
                'p-4 transition-all',
                task.completed && 'opacity-60 bg-muted/50'
              )}
            >
              <div className="flex gap-4">
                {/* Checkbox */}
                <div className="flex-shrink-0 pt-1">
                  <Checkbox
                    checked={task.completed}
                    onCheckedChange={() => toggleTask(task.id)}
                    className="h-5 w-5"
                  />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        'font-semibold text-sm',
                        task.completed && 'line-through text-muted-foreground'
                      )}>
                        {task.title}
                      </p>
                      <p className={cn(
                        'text-sm',
                        task.completed ? 'text-muted-foreground' : 'text-muted-foreground'
                      )}>
                        {task.description}
                      </p>
                    </div>
                  </div>

                  {/* Related Message */}
                  {task.relatedMessage && (
                    <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      From: {task.relatedMessage}
                    </div>
                  )}

                  {/* Badges and Actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2 flex-wrap">
                      <Badge className={priorityConfig[task.priority].color}>
                        {priorityConfig[task.priority].label}
                      </Badge>
                      <Badge className={sourceConfig[task.source].color}>
                        {sourceConfig[task.source].label}
                      </Badge>
                      <Badge variant="outline" className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {task.dueDate}
                      </Badge>
                    </div>

                    {/* Delete Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteTask(task.id)}
                      className="h-8 w-8 p-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
