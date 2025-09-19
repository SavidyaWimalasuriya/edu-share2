import React from 'react'
import { MessageSquare, FileText, Rocket } from 'lucide-react'

const DashboardSidebar = ({ activeTab, setActiveTab, isMobile = false }) => {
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
      id: 'coming-soon',
      label: 'Coming Soon',
      icon: Rocket,
      description: 'Future Features'
    }
  ]

  return (
    <div className={`${isMobile ? 'w-full' : 'w-64'} ${isMobile ? '' : 'bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700'} p-4`}>
      <div className="space-y-3">
        {!isMobile && (
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Navigation
          </h2>
        )}
        
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full aspect-square p-4 rounded-lg border-2 transition-all duration-200 ${
                isActive
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                  : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
              }`}
            >
              <div className="flex flex-col items-center justify-center h-full space-y-2">
                <Icon className={`h-8 w-8 ${isActive ? 'text-blue-600 dark:text-blue-400' : ''}`} />
                <div className="text-center">
                  <div className={`text-sm font-medium ${isActive ? 'text-blue-600 dark:text-blue-400' : ''}`}>
                    {tab.label}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {tab.description}
                  </div>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default DashboardSidebar
