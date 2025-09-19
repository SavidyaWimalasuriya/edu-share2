import React, { useState, useEffect } from 'react'
import Header from '../layout/Header'
import ChatBoxHeader from './ChatBoxHeader'
import MessageList from './MessageList'
import MessageInput from './MessageInput'
import OnlineUsers from './OnlineUsers'
import { useChat } from '../../contexts/ChatContext'

const ChatLayout = ({ isDashboardMode = false, setActiveTab }) => {
  const [showUsers, setShowUsers] = useState(false)
  const [mentionText, setMentionText] = useState('')
  const { markMessagesAsSeen } = useChat()

  const handleMentionUser = (mention) => {
    setMentionText(mention)
  }

  // Mark messages as seen when user visits chat
  useEffect(() => {
    markMessagesAsSeen()
  }, [markMessagesAsSeen])

  if (isDashboardMode) {
    return (
      <div className="h-full flex flex-col">
        <ChatBoxHeader onToggleUsers={() => setShowUsers(!showUsers)} showUsers={showUsers} setActiveTab={setActiveTab} />
        
        <div className="flex-1 flex overflow-hidden">
          {/* Desktop Online Users Sidebar - Left Side */}
          {showUsers && (
            <div className="hidden lg:block">
              <OnlineUsers />
            </div>
          )}

          {/* Chat Area */}
          <div className="flex-1 flex flex-col">
            <MessageList onMentionUser={handleMentionUser} />
            <MessageInput mentionText={mentionText} onMentionSent={() => setMentionText('')} />
          </div>
        </div>

        {/* Mobile Online Users Drawer */}
        <OnlineUsers 
          isMobile={true} 
          isOpen={showUsers} 
          onClose={() => setShowUsers(false)} 
        />
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col">
      <Header onToggleUsers={() => setShowUsers(!showUsers)} showUsersButton={true} hideSignOut={true} />
      
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Online Users Sidebar - Left Side */}
        <div className="hidden lg:block">
          <OnlineUsers />
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          <MessageList onMentionUser={handleMentionUser} />
          <MessageInput mentionText={mentionText} onMentionSent={() => setMentionText('')} />
        </div>
      </div>

      {/* Mobile Online Users Drawer */}
      <OnlineUsers 
        isMobile={true} 
        isOpen={showUsers} 
        onClose={() => setShowUsers(false)} 
      />
    </div>
  )
}

export default ChatLayout
