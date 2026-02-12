'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import {
  TrendingUp,
  Download,
  Calendar,
  MessageSquare,
  Clock,
  Zap,
} from 'lucide-react'

/**
 * Analytics Component
 * Displays communication insights and metrics:
 * - Message volume trends
 * - Platform distribution
 * - Response time analytics
 * - Peak communication times
 * - Self-learning improvements
 */

// Mock data for charts
const messageVolumeData = [
  { day: 'Mon', messages: 45, replies: 32 },
  { day: 'Tue', messages: 52, replies: 38 },
  { day: 'Wed', messages: 48, replies: 35 },
  { day: 'Thu', messages: 61, replies: 44 },
  { day: 'Fri', messages: 55, replies: 40 },
  { day: 'Sat', messages: 28, replies: 18 },
  { day: 'Sun', messages: 32, replies: 22 },
]

const platformDistributionData = [
  { name: 'Gmail', value: 1240, color: '#ef4444' },
  { name: 'Slack', value: 3420, color: '#a855f7' },
  { name: 'Outlook', value: 856, color: '#3b82f6' },
  { name: 'Teams', value: 542, color: '#06b6d4' },
  { name: 'Other', value: 234, color: '#8b5cf6' },
]

const responseTimeData = [
  { hour: '00:00', avgTime: 45 },
  { hour: '04:00', avgTime: 32 },
  { hour: '08:00', avgTime: 28 },
  { hour: '12:00', avgTime: 35 },
  { hour: '16:00', avgTime: 42 },
  { hour: '20:00', avgTime: 38 },
  { hour: '23:00', avgTime: 50 },
]

const improvementData = [
  { week: 'Week 1', accuracy: 72, efficiency: 65 },
  { week: 'Week 2', accuracy: 76, efficiency: 70 },
  { week: 'Week 3', accuracy: 81, efficiency: 78 },
  { week: 'Week 4', accuracy: 85, efficiency: 84 },
]

export function Analytics() {
  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Avg Response Time</p>
              <p className="text-2xl font-bold">38 min</p>
            </div>
            <Clock className="h-8 w-8 text-blue-500 opacity-20" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Messages This Week</p>
              <p className="text-2xl font-bold">321</p>
            </div>
            <MessageSquare className="h-8 w-8 text-purple-500 opacity-20" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">AI Accuracy</p>
              <p className="text-2xl font-bold">85%</p>
              <p className="text-xs text-green-600">↑ 13% from week 1</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-500 opacity-20" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Time Saved</p>
              <p className="text-2xl font-bold">12.5 hrs</p>
              <p className="text-xs text-green-600">This week</p>
            </div>
            <Zap className="h-8 w-8 text-orange-500 opacity-20" />
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Message Volume Trend */}
        <Card className="p-6">
          <div className="mb-4">
            <h3 className="font-semibold text-sm">Message Volume Trend</h3>
            <p className="text-xs text-muted-foreground">Messages and replies over the past week</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={messageVolumeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="messages" fill="#3b82f6" />
              <Bar dataKey="replies" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Platform Distribution */}
        <Card className="p-6">
          <div className="mb-4">
            <h3 className="font-semibold text-sm">Platform Distribution</h3>
            <p className="text-xs text-muted-foreground">Message volume by platform</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={platformDistributionData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {platformDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Response Time by Hour */}
        <Card className="p-6">
          <div className="mb-4">
            <h3 className="font-semibold text-sm">Average Response Time</h3>
            <p className="text-xs text-muted-foreground">Response time by hour of day (minutes)</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={responseTimeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="avgTime"
                stroke="#8b5cf6"
                dot={{ fill: '#8b5cf6' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* AI Improvement Over Time */}
        <Card className="p-6">
          <div className="mb-4">
            <h3 className="font-semibold text-sm">Self-Learning Improvement</h3>
            <p className="text-xs text-muted-foreground">AI accuracy and efficiency gains</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={improvementData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="accuracy"
                stroke="#10b981"
                dot={{ fill: '#10b981' }}
              />
              <Line
                type="monotone"
                dataKey="efficiency"
                stroke="#f59e0b"
                dot={{ fill: '#f59e0b' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Insights */}
      <Card className="p-6 space-y-4">
        <h3 className="font-semibold text-sm">Key Insights</h3>
        <div className="space-y-3">
          <div className="flex gap-3">
            <div className="h-2 w-2 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium">Peak Communication Time</p>
              <p className="text-xs text-muted-foreground">
                Most messages arrive between 9 AM - 5 PM, with peak at 2 PM
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="h-2 w-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium">Slack Dominates</p>
              <p className="text-xs text-muted-foreground">
                Slack accounts for 48% of all messages, followed by Gmail at 17%
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="h-2 w-2 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium">AI Learning Progress</p>
              <p className="text-xs text-muted-foreground">
                Reply accuracy improved 13% in 4 weeks. System is learning your communication style.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="h-2 w-2 rounded-full bg-orange-500 mt-1.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium">Time Savings</p>
              <p className="text-xs text-muted-foreground">
                You've saved 12.5 hours this week using AI-suggested replies and auto-generated tasks
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Export Options */}
      <div className="flex gap-2">
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Export Report
        </Button>
        <Button variant="outline" className="gap-2">
          <Calendar className="h-4 w-4" />
          Custom Date Range
        </Button>
      </div>
    </div>
  )
}
