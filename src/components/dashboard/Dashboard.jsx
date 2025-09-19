import React, { useState } from 'react'
import DashboardHeader from './DashboardHeader'
import DashboardButtons from './DashboardButtons'
import DashboardContent from './DashboardContent'

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard')

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-gray-900">
      {/* Header */}
      <DashboardHeader activeTab={activeTab} />
      
      <div className="flex-1 overflow-hidden">
        {/* Dashboard Buttons - Only show when dashboard tab is active */}
        {activeTab === 'dashboard' ? (
          <DashboardButtons activeTab={activeTab} setActiveTab={setActiveTab} />
        ) : (
          <DashboardContent activeTab={activeTab} setActiveTab={setActiveTab} />
        )}
      </div>
    </div>
  )
}

export default Dashboard
