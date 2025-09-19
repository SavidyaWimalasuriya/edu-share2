import React from 'react'
import { MessageSquare, FileText, Settings, Users, Calendar, BarChart, Shield, Bell, HelpCircle } from 'lucide-react'
import { useChat } from '../../contexts/ChatContext'

const DashboardButtons = ({ activeTab, setActiveTab }) => {
  const { getUnreadCount } = useChat()
  const unreadCount = getUnreadCount()
  
  const tabs = [
    {
      id: 'chat',
      label: 'Chat Box',
      icon: MessageSquare,
      description: 'Group Chat'
    },
    {
      id: 'papers',
      label: 'Papers',
      icon: FileText,
      description: 'Document Management'
    },
    {
      id: 'users',
      label: 'Users',
      icon: Users,
      description: 'User Management'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      description: 'App Configuration'
    },
    {
      id: 'calendar',
      label: 'Calendar',
      icon: Calendar,
      description: 'Schedule Events'
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart,
      description: 'Data Insights'
    },
    {
      id: 'security',
      label: 'Security',
      icon: Shield,
      description: 'Privacy & Security'
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      description: 'Alert Center'
    },
    {
      id: 'help',
      label: 'Help',
      icon: HelpCircle,
      description: 'Support Center'
    }
  ]

  return (
    <div className="h-full overflow-y-auto chat-scrollbar">
      <div className="p-6 pb-20">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            Choose a Feature
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                    isActive
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <div className="flex flex-col items-center space-y-4">
                    <div className={`relative p-4 rounded-lg ${
                      isActive 
                        ? 'bg-blue-100 dark:bg-blue-900/30' 
                        : 'bg-gray-100 dark:bg-gray-700'
                    }`}>
                      <Icon className={`h-8 w-8 ${
                        isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'
                      }`} />
                      {tab.id === 'chat' && unreadCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center min-w-[24px]">
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                      )}
                    </div>
                    
                    <div className="text-center">
                      <h3 className={`text-lg font-semibold mb-2 ${
                        isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-white'
                      }`}>
                        {tab.label}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {tab.description}
                      </p>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardButtons
