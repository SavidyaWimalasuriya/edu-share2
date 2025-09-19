import React from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import { Sun, Moon, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const DashboardHeader = ({ activeTab }) => {
  const { user, signOut } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    try {
      const { error } = await signOut()
      if (error) {
        console.error('Sign out error:', error)
        // Still navigate even if there's an error
      }
      navigate('/auth')
    } catch (err) {
      console.error('Sign out exception:', err)
      navigate('/auth')
    }
  }

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side - Logo and Username */}
        <div className="flex items-center space-x-4">
          <img 
            src={isDark ? "/logo-dark.png" : "/logo.png"} 
            alt="Edu Share Logo" 
            className="h-12 w-12 rounded-full object-cover"
          />
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              Edu Share
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Welcome, {user?.user_metadata?.full_name || user?.email || 'User'}
            </p>
          </div>
        </div>

        {/* Right side - Theme toggle and Sign out */}
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleTheme}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {activeTab !== 'chat' && (
            <button
              onClick={handleSignOut}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

export default DashboardHeader
