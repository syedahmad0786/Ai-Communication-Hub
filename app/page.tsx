'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Mail, 
  MessageSquare, 
  Zap, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Plus,
  Search,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  Sparkles,
  Send,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Archive,
  Trash2,
  Tag,
  Filter,
  Download,
  Calendar,
  Users,
  TrendingUp,
  Brain,
  Zap as ZapIcon,
  MessageCircle,
  Gmail,
  Slack,
  MessageSquareMore,
  Smartphone,
} from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Sidebar } from '@/components/layout/sidebar'
import { MessageList } from '@/components/sections/message-list'
import { TodoList } from '@/components/sections/todo-list'
import { SuggestedReplies } from '@/components/sections/suggested-replies'
import { Analytics } from '@/components/sections/analytics'
import { PlatformIntegrations } from '@/components/sections/platform-integrations'

/**
 * Main Dashboard Page
 * Displays the unified communication hub with:
 * - Multi-platform message aggregation
 * - AI-powered summarization and insights
 * - Smart reply suggestions
 * - Auto-generated todo lists
 * - Priority scoring and reminders
 * - Self-learning system
 */
export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeTab, setActiveTab] = useState('inbox')
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-6 space-y-6">
            {/* Welcome Section */}
            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tight">Communication Hub</h1>
              <p className="text-muted-foreground">
                Manage all your messages from one unified dashboard with AI-powered insights
              </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="p-4 border-l-4 border-l-blue-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Unread Messages</p>
                    <p className="text-2xl font-bold">24</p>
                  </div>
                  <Mail className="h-8 w-8 text-blue-500 opacity-20" />
                </div>
              </Card>

              <Card className="p-4 border-l-4 border-l-purple-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Pending Replies</p>
                    <p className="text-2xl font-bold">8</p>
                  </div>
                  <Clock className="h-8 w-8 text-purple-500 opacity-20" />
                </div>
              </Card>

              <Card className="p-4 border-l-4 border-l-green-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Today's Tasks</p>
                    <p className="text-2xl font-bold">5</p>
                  </div>
                  <CheckCircle2 className="h-8 w-8 text-green-500 opacity-20" />
                </div>
              </Card>

              <Card className="p-4 border-l-4 border-l-orange-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">High Priority</p>
                    <p className="text-2xl font-bold">3</p>
                  </div>
                  <AlertCircle className="h-8 w-8 text-orange-500 opacity-20" />
                </div>
              </Card>
            </div>

            {/* Main Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="inbox" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span className="hidden sm:inline">Inbox</span>
                </TabsTrigger>
                <TabsTrigger value="todos" className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Tasks</span>
                </TabsTrigger>
                <TabsTrigger value="replies" className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  <span className="hidden sm:inline">Replies</span>
                </TabsTrigger>
                <TabsTrigger value="integrations" className="flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  <span className="hidden sm:inline">Platforms</span>
                </TabsTrigger>
                <TabsTrigger value="analytics" className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  <span className="hidden sm:inline">Analytics</span>
                </TabsTrigger>
              </TabsList>

              {/* Inbox Tab */}
              <TabsContent value="inbox" className="space-y-4">
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search messages..."
                      className="pl-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                  </Button>
                </div>
                <MessageList selectedId={selectedMessage} onSelectMessage={setSelectedMessage} />
              </TabsContent>

              {/* Tasks Tab */}
              <TabsContent value="todos" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold">Auto-Generated Tasks</h2>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size="sm" className="gap-2">
                        <Plus className="h-4 w-4" />
                        Add Task
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Create New Task</DialogTitle>
                        <DialogDescription>
                          Add a new task to your daily todo list
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <Input placeholder="Task title..." />
                        <Textarea placeholder="Task description..." />
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select priority" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="low">Low</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button className="w-full">Create Task</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                <TodoList />
              </TabsContent>

              {/* AI Replies Tab */}
              <TabsContent value="replies" className="space-y-4">
                <SuggestedReplies />
              </TabsContent>

              {/* Integrations Tab */}
              <TabsContent value="integrations" className="space-y-4">
                <PlatformIntegrations />
              </TabsContent>

              {/* Analytics Tab */}
              <TabsContent value="analytics" className="space-y-4">
                <Analytics />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
