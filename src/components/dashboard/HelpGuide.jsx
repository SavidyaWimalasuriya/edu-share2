import React, { useState, useRef } from 'react'
import { 
  HelpCircle, 
  MessageSquare, 
  FileText, 
  Users, 
  Settings, 
  Calendar,
  ChevronDown,
  ChevronRight,
  Upload,
  Download,
  Trash2,
  Edit,
  Plus,
  Bell,
  Shield,
  BarChart,
  ArrowUp,
  Mail
} from 'lucide-react'

const HelpGuide = () => {
  const [expandedSections, setExpandedSections] = useState({})
  const [showScrollTop, setShowScrollTop] = useState(false)
  const scrollContainerRef = useRef(null)

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const scrollToTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    }
  }

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollTop } = scrollContainerRef.current
      setShowScrollTop(scrollTop > 300)
    }
  }

  const sections = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      icon: HelpCircle,
      content: (
        <div className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Welcome to Edu Share!</h4>
            <p className="text-blue-800 dark:text-blue-200 text-sm">
              This is your collaborative learning platform. Navigate through different tabs to access various features.
            </p>
          </div>
          
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900 dark:text-white">Quick Navigation:</h4>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li className="flex items-center space-x-2">
                <MessageSquare className="h-4 w-4 text-blue-500" />
                <span><strong>Chat Box:</strong> Group discussions and real-time messaging</span>
              </li>
              <li className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-green-500" />
                <span><strong>Papers:</strong> Upload and share PDF documents</span>
              </li>
              <li className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-purple-500" />
                <span><strong>Users:</strong> View all registered users and their status</span>
              </li>
              <li className="flex items-center space-x-2">
                <Settings className="h-4 w-4 text-gray-500" />
                <span><strong>Settings:</strong> Manage your profile and preferences</span>
              </li>
              <li className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-orange-500" />
                <span><strong>Calendar:</strong> Schedule and manage events</span>
              </li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'chat-features',
      title: 'Chat Box Features',
      icon: MessageSquare,
      content: (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">💬 Real-time Messaging</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Send messages instantly</li>
                <li>• See who's online</li>
                <li>• View message timestamps</li>
                <li>• Automatic message deletion (weekly)</li>
              </ul>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">👥 User Avatars</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Upload profile pictures</li>
                <li>• See avatars in messages</li>
                <li>• Online status indicators</li>
                <li>• Fallback to initials</li>
              </ul>
            </div>
          </div>
          
          <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
            <h4 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-2">📝 Tips for Chat:</h4>
            <ul className="text-yellow-800 dark:text-yellow-200 text-sm space-y-1">
              <li>• Messages are automatically deleted weekly</li>
              <li>• Red badge shows unread message count</li>
              <li>• Click on user avatars to see their profile</li>
              <li>• Use clear, concise messages for better communication</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'papers-management',
      title: 'Papers Management',
      icon: FileText,
      content: (
        <div className="space-y-4">
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
            <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">📄 Uploading Papers</h4>
            <div className="space-y-2 text-green-800 dark:text-green-200 text-sm">
              <p><strong>Step 1:</strong> Click "Upload Paper" button</p>
              <p><strong>Step 2:</strong> Select PDF file (max 2MB for faster uploads)</p>
              <p><strong>Step 3:</strong> File uploads automatically</p>
              <p><strong>Step 4:</strong> Paper appears in the list</p>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center space-x-2">
                <Download className="h-4 w-4 text-blue-500" />
                <span>Download Papers</span>
              </h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Click download button on any paper</li>
                <li>• Files open in new tab</li>
                <li>• Available to all users</li>
                <li>• Works on mobile and desktop</li>
              </ul>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center space-x-2">
                <Trash2 className="h-4 w-4 text-red-500" />
                <span>Delete Papers</span>
              </h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Only delete your own papers</li>
                <li>• Click delete button</li>
                <li>• Confirm deletion</li>
                <li>• Cannot be undone</li>
              </ul>
            </div>
          </div>
          
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">💡 Paper Tips:</h4>
            <ul className="text-blue-800 dark:text-blue-200 text-sm space-y-1">
              <li>• Use descriptive filenames for easy identification</li>
              <li>• Keep files under 2MB for faster uploads</li>
              <li>• PDF format recommended for best compatibility</li>
              <li>• All users can download any uploaded paper</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'user-management',
      title: 'User Management',
      icon: Users,
      content: (
        <div className="space-y-4">
          <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
            <h4 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">👥 Viewing Users</h4>
            <div className="space-y-2 text-purple-800 dark:text-purple-200 text-sm">
              <p><strong>All Users Tab:</strong> See everyone registered in the system</p>
              <p><strong>Online Status:</strong> Green dot indicates user is currently online</p>
              <p><strong>User Avatars:</strong> Profile pictures or initials displayed</p>
              <p><strong>User Count:</strong> Total number of registered users shown</p>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">🟢 Online Users</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Real-time status updates</li>
                <li>• Green dot for active users</li>
                <li>• Shows in chat sidebar</li>
                <li>• Updates automatically</li>
              </ul>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">👤 User Profiles</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• View user avatars</li>
                <li>• See full names</li>
                <li>• Check online/offline status</li>
                <li>• Click to view profile details</li>
              </ul>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'profile-settings',
      title: 'Profile & Settings',
      icon: Settings,
      content: (
        <div className="space-y-4">
          <div className="bg-gray-50 dark:bg-gray-900/20 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">⚙️ Managing Your Profile</h4>
            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Edit Profile:</p>
                <p>Click "Edit" button to modify your information</p>
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Upload Avatar:</p>
                <p>Click "Upload Image" to add a profile picture (max 2MB)</p>
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Save Changes:</p>
                <p>Click "Save" to update your profile information</p>
              </div>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">📝 Profile Fields</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• <strong>Full Name:</strong> Your display name</li>
                <li>• <strong>Email:</strong> Cannot be changed</li>
                <li>• <strong>Avatar:</strong> Profile picture</li>
                <li>• <strong>Account Details:</strong> Read-only info</li>
              </ul>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">💾 Saving Changes</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Changes save automatically</li>
                <li>• Success message confirms update</li>
                <li>• Profile updates in real-time</li>
                <li>• Works across all devices</li>
              </ul>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'calendar-events',
      title: 'Calendar & Events',
      icon: Calendar,
      content: (
        <div className="space-y-4">
          <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
            <h4 className="font-semibold text-orange-900 dark:text-orange-100 mb-2">📅 Creating Events</h4>
            <div className="space-y-2 text-orange-800 dark:text-orange-200 text-sm">
              <p><strong>Step 1:</strong> Click on any date in the calendar</p>
              <p><strong>Step 2:</strong> Fill out event details (title required)</p>
              <p><strong>Step 3:</strong> Set start/end dates and times</p>
              <p><strong>Step 4:</strong> Add location and attendees</p>
              <p><strong>Step 5:</strong> Click "Save Event"</p>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center space-x-2">
                <Edit className="h-4 w-4 text-blue-500" />
                <span>Managing Events</span>
              </h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Click event to edit details</li>
                <li>• Modify title, time, location</li>
                <li>• Add or remove attendees</li>
                <li>• Save changes instantly</li>
              </ul>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center space-x-2">
                <Trash2 className="h-4 w-4 text-red-500" />
                <span>Deleting Events</span>
              </h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Red "×" button on your events</li>
                <li>• Confirmation dialog appears</li>
                <li>• Only delete your own events</li>
                <li>• Cannot be undone</li>
              </ul>
            </div>
          </div>
          
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">🎨 Event Types & Colors</h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
              <div className="bg-blue-100 text-blue-800 p-2 rounded text-center">Meeting</div>
              <div className="bg-red-100 text-red-800 p-2 rounded text-center">Deadline</div>
              <div className="bg-green-100 text-green-800 p-2 rounded text-center">Presentation</div>
              <div className="bg-yellow-100 text-yellow-800 p-2 rounded text-center">Exam</div>
              <div className="bg-purple-100 text-purple-800 p-2 rounded text-center">Other</div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'contact-us',
      title: 'Contact Us',
      icon: Mail,
      content: (
        <div className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">📧 Get in Touch</h4>
            <p className="text-blue-800 dark:text-blue-200 text-sm mb-4">
              Need help or have questions? Our support team is here to assist you. 
              Reach out to us via email for any technical issues, feature requests, or general inquiries.
            </p>
          </div>
          
          <div className="grid md:grid-cols-1 gap-4">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center space-x-2">
                <Mail className="h-4 w-4 text-blue-500" />
                <span>Support Team</span>
              </h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    U
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Uvak Trading</p>
                    <a 
                      href="mailto:Uvaktrading@gmail.com" 
                      className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
                    >
                      Uvaktrading@gmail.com
                    </a>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    S
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Savidya Wimalasuriya</p>
                    <a 
                      href="mailto:savidyawimalasuriya2008@gmail.com" 
                      className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
                    >
                      savidyawimalasuriya2008@gmail.com
                    </a>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    H
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Hasitha Dilum</p>
                    <a 
                      href="mailto:hasithadilum1@gmail.com" 
                      className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
                    >
                      hasithadilum1@gmail.com
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
            <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">💡 Contact Tips</h4>
            <ul className="text-green-800 dark:text-green-200 text-sm space-y-1">
              <li>• Include a clear subject line describing your issue</li>
              <li>• Provide screenshots if reporting bugs</li>
              <li>• Mention your browser and device type</li>
              <li>• We typically respond within 24-48 hours</li>
              <li>• For urgent issues, mark your email as "URGENT"</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'troubleshooting',
      title: 'Troubleshooting',
      icon: Shield,
      content: (
        <div className="space-y-4">
          <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
            <h4 className="font-semibold text-red-900 dark:text-red-100 mb-2">🚨 Common Issues</h4>
            <div className="space-y-3 text-sm text-red-800 dark:text-red-200">
              <div>
                <p className="font-medium">Upload Not Working:</p>
                <p>• Check file size (max 2MB)</p>
                <p>• Ensure PDF format</p>
                <p>• Try refreshing the page</p>
              </div>
              <div>
                <p className="font-medium">Events Not Saving:</p>
                <p>• Check internet connection</p>
                <p>• Verify all required fields filled</p>
                <p>• Try creating event again</p>
              </div>
              <div>
                <p className="font-medium">Profile Not Updating:</p>
                <p>• Click "Save" button</p>
                <p>• Check for error messages</p>
                <p>• Refresh page after saving</p>
              </div>
            </div>
          </div>
          
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
            <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">✅ Quick Fixes</h4>
            <ul className="text-green-800 dark:text-green-200 text-sm space-y-1">
              <li>• Refresh the page if something seems stuck</li>
              <li>• Check browser console (F12) for error messages</li>
              <li>• Ensure stable internet connection</li>
              <li>• Try logging out and back in</li>
              <li>• Clear browser cache if issues persist</li>
            </ul>
          </div>
          
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">📞 Getting Help</h4>
            <div className="text-blue-800 dark:text-blue-200 text-sm space-y-2">
              <p>If you continue experiencing issues:</p>
              <ul className="space-y-1 ml-4">
                <li>• Check the browser console for error messages</li>
                <li>• Try using a different browser</li>
                <li>• Ensure JavaScript is enabled</li>
                <li>• Contact your system administrator</li>
              </ul>
            </div>
          </div>
        </div>
      )
    }
  ]

  return (
    <div 
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto p-4 sm:p-6 h-full scroll-smooth"
      onScroll={handleScroll}
    >
      <div className="max-w-4xl mx-auto pb-8">
        {/* Header */}
        <div className="flex items-center space-x-3 mb-6">
          <HelpCircle className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Help & User Guide
          </h2>
        </div>

        {/* Introduction */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-lg mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Welcome to Edu Share! 🎓
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            This comprehensive guide will help you make the most of your collaborative learning platform. 
            Click on any section below to expand and learn more about each feature.
          </p>
        </div>

        {/* Help Sections */}
        <div className="space-y-4">
          {sections.map((section) => {
            const Icon = section.icon
            const isExpanded = expandedSections[section.id]
            
            return (
              <div
                key={section.id}
                className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
              >
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                      {section.title}
                    </h3>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-gray-500" />
                  )}
                </button>
                
                {isExpanded && (
                  <div className="px-6 pb-6 border-t border-gray-200 dark:border-gray-700">
                    <div className="pt-4">
                      {section.content}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Footer */}
        <div className="mt-8 p-6 bg-gray-50 dark:bg-gray-900/20 rounded-lg text-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Need More Help? 🤝
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            This guide covers all the main features of Edu Share. If you have additional questions or encounter any issues, 
            don't hesitate to reach out for support.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
              <Bell className="h-4 w-4" />
              <span>Check notifications for updates</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
              <Shield className="h-4 w-4" />
              <span>Your data is secure</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
              <BarChart className="h-4 w-4" />
              <span>Analytics coming soon</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg transition-all duration-300 z-50"
          title="Scroll to top"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  )
}

export default HelpGuide
