import React, { useState, useRef } from 'react'
import { useChat } from '../../contexts/ChatContext'
import { useAuth } from '../../contexts/AuthContext'
import { Send, Image, X } from 'lucide-react'

const MessageInput = ({ mentionText, onMentionSent }) => {
  const [message, setMessage] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef(null)
  const { sendMessage } = useChat()
  const { user } = useAuth()

  // Handle mention text when it's passed from parent
  React.useEffect(() => {
    if (mentionText) {
      setMessage(prev => prev + mentionText)
      onMentionSent && onMentionSent()
    }
  }, [mentionText, onMentionSent])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!message.trim() && !selectedFile) return

    setIsUploading(true)
    
    if (selectedFile) {
      await sendMessage(message, 'image', selectedFile)
      setSelectedFile(null)
      setPreviewUrl(null)
    } else {
      await sendMessage(message, 'text')
    }
    
    setMessage('')
    setIsUploading(false)
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.type.startsWith('image/')) {
        setSelectedFile(file)
        const url = URL.createObjectURL(file)
        setPreviewUrl(url)
      } else {
        alert('Please select an image file')
      }
    }
  }

  const removeFile = () => {
    setSelectedFile(null)
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }
  }

  if (!user) return null

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-900">
      {previewUrl && (
        <div className="mb-4 relative">
          <img
            src={previewUrl}
            alt="Preview"
            className="max-w-xs h-32 object-cover rounded-lg animate-scale-in"
          />
          <button
            onClick={removeFile}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="flex space-x-2">
        <div className="flex-1 flex items-center space-x-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            disabled={isUploading}
          />
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept="image/*"
            className="hidden"
          />
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors active:scale-95 duration-150"
            disabled={isUploading}
          >
            <Image className="h-5 w-5" />
          </button>
        </div>
        
        <button
          type="submit"
          disabled={(!message.trim() && !selectedFile) || isUploading}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors active:scale-95 duration-150"
        >
          {isUploading ? (
            <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
          ) : (
            <Send className="h-5 w-5" />
          )}
        </button>
      </form>
    </div>
  )
}

export default MessageInput
