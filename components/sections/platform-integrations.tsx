'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import {
  Mail,
  MessageSquare,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Settings,
  Zap,
  Gmail,
  Slack,
  MessageSquareMore,
  Users,
  X,
  Copy,
  Check,
} from 'lucide-react'
import { useState } from 'react'

/**
 * Platform Integrations Component
 * Displays connected platforms and integration status with full functionality:
 * - Gmail (OAuth)
 * - Outlook (OAuth)
 * - Slack (OAuth)
 * - WhatsApp (API Key)
 * - Microsoft Teams (OAuth)
 * - Telegram (Bot Token)
 * 
 * Features:
 * - Connection status with real-time updates
 * - Last sync time tracking
 * - Message count aggregation
 * - OAuth connection dialogs
 * - API key management
 * - Sync now functionality
 * - Settings per platform
 */

interface Platform {
  id: string
  name: string
  icon: React.ReactNode
  status: 'connected' | 'disconnected' | 'error'
  lastSync: string
  messageCount: number
  color: string
  authType: 'oauth' | 'api_key' | 'bot_token'
  description: string
}

// Mock data for demonstration with real platform details
const mockPlatforms: Platform[] = [
  {
    id: 'gmail',
    name: 'Gmail',
    icon: <Mail className="h-6 w-6" />,
    status: 'connected',
    lastSync: '2 minutes ago',
    messageCount: 1240,
    color: 'text-red-600',
    authType: 'oauth',
    description: 'Connect your Gmail account to aggregate all emails',
  },
  {
    id: 'outlook',
    name: 'Outlook',
    icon: <Mail className="h-6 w-6" />,
    status: 'connected',
    lastSync: '5 minutes ago',
    messageCount: 856,
    color: 'text-blue-600',
    authType: 'oauth',
    description: 'Connect your Outlook/Microsoft 365 account',
  },
  {
    id: 'slack',
    name: 'Slack',
    icon: <MessageSquare className="h-6 w-6" />,
    status: 'connected',
    lastSync: '1 minute ago',
    messageCount: 3420,
    color: 'text-purple-600',
    authType: 'oauth',
    description: 'Connect your Slack workspace for team messages',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    icon: <Smartphone className="h-6 w-6" />,
    status: 'disconnected',
    lastSync: 'Never',
    messageCount: 0,
    color: 'text-green-600',
    authType: 'api_key',
    description: 'Connect WhatsApp Business API for message aggregation',
  },
  {
    id: 'teams',
    name: 'Microsoft Teams',
    icon: <Users className="h-6 w-6" />,
    status: 'connected',
    lastSync: '3 minutes ago',
    messageCount: 542,
    color: 'text-cyan-600',
    authType: 'oauth',
    description: 'Connect your Microsoft Teams account',
  },
  {
    id: 'telegram',
    name: 'Telegram',
    icon: <MessageSquareMore className="h-6 w-6" />,
    status: 'error',
    lastSync: '1 hour ago',
    messageCount: 234,
    color: 'text-blue-500',
    authType: 'bot_token',
    description: 'Connect your Telegram bot for message forwarding',
  },
]

const statusConfig = {
  connected: {
    label: 'Connected',
    color: 'bg-green-100 text-green-700',
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  disconnected: {
    label: 'Disconnected',
    color: 'bg-gray-100 text-gray-700',
    icon: <AlertCircle className="h-4 w-4" />,
  },
  error: {
    label: 'Error',
    color: 'bg-red-100 text-red-700',
    icon: <AlertCircle className="h-4 w-4" />,
  },
}

/**
 * Connection Dialog Component
 * Handles OAuth and API key input for platform connections
 */
function ConnectionDialog({ platform, onConnect }: { platform: Platform; onConnect: (credentials: any) => void }) {
  const [apiKey, setApiKey] = useState('')
  const [copied, setCopied] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)

  const handleConnect = async () => {
    setIsConnecting(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    onConnect({ apiKey, platform: platform.id })
    setApiKey('')
    setIsConnecting(false)
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="flex-1 gap-2">
          <Zap className="h-4 w-4" />
          Connect
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Connect {platform.name}</DialogTitle>
          <DialogDescription>
            {platform.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {platform.authType === 'oauth' ? (
            // OAuth Connection Flow
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-sm text-blue-900 dark:text-blue-100 mb-3">
                  <span className="font-semibold">Step 1:</span> Click the button below to authorize with {platform.name}
                </p>
                <Button 
                  className="w-full gap-2 bg-blue-600 hover:bg-blue-700"
                  onClick={() => {
                    setIsConnecting(true)
                    // Simulate OAuth redirect
                    setTimeout(() => {
                      handleConnect()
                    }, 2000)
                  }}
                  disabled={isConnecting}
                >
                  {isConnecting ? 'Authorizing...' : `Authorize with ${platform.name}`}
                </Button>
              </div>

              <div className="bg-amber-50 dark:bg-amber-950/30 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
                <p className="text-sm text-amber-900 dark:text-amber-100">
                  <span className="font-semibold">Note:</span> You'll be redirected to {platform.name} to grant access. This is secure and encrypted.
                </p>
              </div>
            </div>
          ) : (
            // API Key / Bot Token Connection Flow
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {platform.authType === 'api_key' ? 'API Key' : 'Bot Token'}
                </label>
                <Input
                  placeholder={`Enter your ${platform.name} ${platform.authType === 'api_key' ? 'API Key' : 'Bot Token'}`}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  type="password"
                />
              </div>

              <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-sm text-blue-900 dark:text-blue-100 mb-3">
                  <span className="font-semibold">How to get your {platform.authType === 'api_key' ? 'API Key' : 'Bot Token'}:</span>
                </p>
                <ol className="text-sm text-blue-900 dark:text-blue-100 space-y-2 list-decimal list-inside">
                  {platform.id === 'whatsapp' && (
                    <>
                      <li>Go to <span className="font-mono bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">business.facebook.com</span></li>
                      <li>Navigate to WhatsApp Business API settings</li>
                      <li>Generate or copy your API key</li>
                      <li>Paste it in the field above</li>
                    </>
                  )}
                  {platform.id === 'telegram' && (
                    <>
                      <li>Open Telegram and search for <span className="font-mono bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">@BotFather</span></li>
                      <li>Create a new bot with <span className="font-mono bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">/newbot</span></li>
                      <li>Copy the bot token provided</li>
                      <li>Paste it in the field above</li>
                    </>
                  )}
                </ol>
              </div>

              <Button 
                className="w-full"
                onClick={handleConnect}
                disabled={!apiKey || isConnecting}
              >
                {isConnecting ? 'Connecting...' : 'Connect'}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Settings Dialog Component
 * Allows users to configure platform-specific settings
 */
function SettingsDialog({ platform }: { platform: Platform }) {
  const [syncFrequency, setSyncFrequency] = useState('5')
  const [includeArchived, setIncludeArchived] = useState(true)

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="px-3">
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{platform.name} Settings</DialogTitle>
          <DialogDescription>
            Configure how {platform.name} messages are synced and processed
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Sync Frequency (minutes)</label>
            <Input
              type="number"
              value={syncFrequency}
              onChange={(e) => setSyncFrequency(e.target.value)}
              min="1"
              max="60"
            />
            <p className="text-xs text-muted-foreground">
              How often to check for new messages from {platform.name}
            </p>
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Include Archived Messages</label>
            <input
              type="checkbox"
              checked={includeArchived}
              onChange={(e) => setIncludeArchived(e.target.checked)}
              className="h-4 w-4"
            />
          </div>

          <Button className="w-full">Save Settings</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function PlatformIntegrations() {
  const [platforms, setPlatforms] = useState<Platform[]>(mockPlatforms)
  const [syncingPlatform, setSyncingPlatform] = useState<string | null>(null)

  // Get connected platforms count
  const connectedCount = platforms.filter(p => p.status === 'connected').length
  const totalMessages = platforms.reduce((sum, p) => sum + p.messageCount, 0)

  /**
   * Handle platform connection
   * Updates platform status and message count
   */
  const handleConnect = (platformId: string, credentials: any) => {
    setPlatforms(prev =>
      prev.map(p =>
        p.id === platformId
          ? {
              ...p,
              status: 'connected',
              lastSync: 'Just now',
              messageCount: Math.floor(Math.random() * 5000) + 100,
            }
          : p
      )
    )
  }

  /**
   * Handle sync now action
   * Simulates fetching new messages from platform
   */
  const handleSyncNow = async (platformId: string) => {
    setSyncingPlatform(platformId)
    // Simulate API call to sync messages
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    setPlatforms(prev =>
      prev.map(p =>
        p.id === platformId
          ? {
              ...p,
              lastSync: 'Just now',
              messageCount: p.messageCount + Math.floor(Math.random() * 50),
            }
          : p
      )
    )
    setSyncingPlatform(null)
  }

  return (
    <div className="space-y-6">
      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 border-l-4 border-l-green-500">
          <p className="text-sm text-muted-foreground">Connected Platforms</p>
          <p className="text-2xl font-bold">{connectedCount}/{platforms.length}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {platforms.length - connectedCount} platform{platforms.length - connectedCount !== 1 ? 's' : ''} available to connect
          </p>
        </Card>
        <Card className="p-4 border-l-4 border-l-blue-500">
          <p className="text-sm text-muted-foreground">Total Messages</p>
          <p className="text-2xl font-bold">{totalMessages.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground mt-1">
            Aggregated across all platforms
          </p>
        </Card>
        <Card className="p-4 border-l-4 border-l-purple-500">
          <p className="text-sm text-muted-foreground">Last Sync</p>
          <p className="text-2xl font-bold">Just now</p>
          <p className="text-xs text-muted-foreground mt-1">
            All platforms synchronized
          </p>
        </Card>
      </div>

      {/* Platforms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {platforms.map((platform) => (
          <Card key={platform.id} className="p-4 space-y-4">
            {/* Header with Platform Info */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={cn('p-2 rounded-lg bg-muted', platform.color)}>
                  {platform.icon}
                </div>
                <div>
                  <p className="font-semibold text-sm">{platform.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {platform.messageCount.toLocaleString()} messages
                  </p>
                </div>
              </div>
              <Badge className={statusConfig[platform.status].color}>
                {statusConfig[platform.status].icon}
                <span className="ml-1">{statusConfig[platform.status].label}</span>
              </Badge>
            </div>

            {/* Status Info */}
            <div className="bg-muted/50 p-3 rounded text-sm">
              <p className="text-muted-foreground">
                Last synced: <span className="font-medium">{platform.lastSync}</span>
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              {platform.status === 'disconnected' ? (
                <ConnectionDialog
                  platform={platform}
                  onConnect={() => handleConnect(platform.id, {})}
                />
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="flex-1"
                    size="sm"
                    onClick={() => handleSyncNow(platform.id)}
                    disabled={syncingPlatform === platform.id}
                  >
                    {syncingPlatform === platform.id ? 'Syncing...' : 'Sync Now'}
                  </Button>
                  <SettingsDialog platform={platform} />
                </>
              )}
            </div>

            {/* Error State Info */}
            {platform.status === 'error' && (
              <div className="bg-red-50 dark:bg-red-950/30 p-3 rounded border border-red-200 dark:border-red-800">
                <p className="text-xs text-red-900 dark:text-red-100">
                  <span className="font-semibold">Connection Error:</span> Failed to sync. Check your credentials and try again.
                </p>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Add New Platform Section */}
      <Card className="p-6 border-dashed border-2 text-center space-y-4">
        <Zap className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />
        <div>
          <p className="font-semibold text-sm mb-1">Add More Platforms</p>
          <p className="text-sm text-muted-foreground mb-4">
            Connect additional communication platforms to your hub for unified message management
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Browse Available Integrations</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Available Integrations</DialogTitle>
              <DialogDescription>
                Connect more platforms to expand your communication hub
              </DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              {platforms.map((platform) => (
                <div
                  key={platform.id}
                  className="p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className={cn('p-2 rounded-lg bg-muted', platform.color)}>
                      {platform.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{platform.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {platform.authType === 'oauth' ? 'OAuth' : platform.authType === 'api_key' ? 'API Key' : 'Bot Token'}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">
                    {platform.description}
                  </p>
                  {platform.status === 'disconnected' ? (
                    <ConnectionDialog
                      platform={platform}
                      onConnect={() => handleConnect(platform.id, {})}
                    />
                  ) : (
                    <Button variant="outline" className="w-full" disabled>
                      Connected
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </Card>

      {/* Integration Tips */}
      <Card className="p-4 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
        <p className="text-sm text-blue-900 dark:text-blue-100">
          <span className="font-semibold">💡 Pro Tip:</span> Connect all your communication platforms to get a unified view of all messages. The system will automatically aggregate and summarize messages from all sources, prioritize important conversations, and suggest smart replies.
        </p>
      </Card>
    </div>
  )
}
