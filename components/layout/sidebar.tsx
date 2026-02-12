'use client'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Mail,
  CheckCircle2,
  Sparkles,
  Zap,
  TrendingUp,
  Settings,
  HelpCircle,
  X,
  Brain,
  MessageSquare,
  Archive,
  Trash2,
} from 'lucide-react'
import Link from 'next/link'

/**
 * Sidebar Component
 * Navigation menu with:
 * - Main sections (Inbox, Tasks, Replies, Integrations, Analytics)
 * - Secondary actions (Archive, Trash)
 * - Settings and Help
 * - Responsive design (collapsible on mobile)
 * 
 * Props:
 * - isOpen: Whether sidebar is visible on mobile
 * - onClose: Callback to close sidebar on mobile
 * - activeTab: Current active tab from parent (inbox, todos, replies, integrations, analytics)
 * - onTabChange: Callback to update active tab in parent
 */
interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  activeTab: string
  onTabChange: (tab: string) => void
}

export function Sidebar({ isOpen, onClose, activeTab, onTabChange }: SidebarProps) {
  // Navigation items with icons and labels
  // IDs must match the tab values in the main page (inbox, todos, replies, integrations, analytics)
  const mainItems = [
    { id: 'inbox', label: 'Inbox', icon: Mail, badge: 24 },
    { id: 'todos', label: 'Tasks', icon: CheckCircle2, badge: 5 },
    { id: 'replies', label: 'AI Replies', icon: Sparkles, badge: 8 },
    { id: 'integrations', label: 'Platforms', icon: Zap },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  ]

  const secondaryItems = [
    { id: 'archive', label: 'Archive', icon: Archive },
    { id: 'trash', label: 'Trash', icon: Trash2 },
  ]

  const bottomItems = [
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'help', label: 'Help & Support', icon: HelpCircle },
  ]

  // Handle navigation click - update parent's activeTab state
  const handleNavClick = (itemId: string) => {
    onTabChange(itemId)
    // Close sidebar on mobile after selection
    onClose()
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-screen w-64 border-r bg-background transition-transform duration-300 lg:relative lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <span className="font-semibold text-sm">AI Hub</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="lg:hidden"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Main Navigation */}
          <nav className="flex-1 overflow-auto p-4 space-y-2">
            {/* Main Items */}
            <div className="space-y-1">
              {mainItems.map((item) => {
                const Icon = item.icon
                // Check if this item is currently active by comparing with activeTab from parent
                const isActive = activeTab === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={cn(
                      'w-full flex items-center justify-between px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-xs bg-red-500 text-white rounded-full px-2 py-0.5">
                        {item.badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Divider */}
            <div className="my-4 border-t" />

            {/* Secondary Items */}
            <div className="space-y-1">
              {secondaryItems.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                      'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </div>
          </nav>

          {/* Bottom Navigation */}
          <div className="border-t p-4 space-y-1">
            {bottomItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                    'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </div>

          {/* User Profile */}
          <div className="border-t p-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">Ahmad Bukhari</p>
                <p className="text-xs text-muted-foreground truncate">
                  ahmadbukhari4245@gmail.com
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
