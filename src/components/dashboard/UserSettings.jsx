import React, { useState, useEffect, useRef } from 'react'
import { User, Save, Edit3, Mail, Calendar, AlertCircle, CheckCircle, Upload, X } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useChat } from '../../contexts/ChatContext'
import { supabase } from '../../lib/supabase'

const UserSettings = () => {
  const { user, updateProfile } = useAuth()
  const { profilesById } = useChat()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)
  
  // Form state
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    avatar_url: ''
  })

  // Initialize form data when user or profile data changes
  useEffect(() => {
    if (user) {
      const profile = profilesById?.[user?.id]
      const initialData = {
        full_name: profile?.full_name || user.user_metadata?.full_name || '',
        email: user.email || '',
        avatar_url: profile?.avatar_url || user.user_metadata?.avatar_url || ''
      }
      console.log('Initializing form data:', initialData)
      setFormData(initialData)
    }
  }, [user, profilesById])

  // Debug file input ref
  useEffect(() => {
    console.log('File input ref updated:', fileInputRef.current)
  }, [])

  // Listen for profile updates to refresh form data
  useEffect(() => {
    const handleProfileUpdate = () => {
      console.log('Profile update event received')
      if (user && profilesById) {
        const profile = profilesById?.[user?.id]
        console.log('Updated profile data:', profile)
        const newFormData = {
          full_name: profile?.full_name || user.user_metadata?.full_name || '',
          email: user.email || '',
          avatar_url: profile?.avatar_url || user.user_metadata?.avatar_url || ''
        }
        console.log('Setting new form data:', newFormData)
        setFormData(newFormData)
      }
    }

    window.addEventListener('profileUpdated', handleProfileUpdate)
    
    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate)
    }
  }, [user, profilesById])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleAvatarUpload = async (file) => {
    if (!file || !user) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please select an image file' })
      return
    }

    // Validate file size (max 2MB for faster uploads)
    if (file.size > 2 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image size must be less than 2MB for faster uploads' })
      return
    }

    setUploading(true)
    setMessage({ type: 'info', text: 'Uploading avatar...' })

    try {
      // Method 1: Try to convert to base64 and store as data URL (fallback)
      const convertToBase64 = (file) => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = reject
          reader.readAsDataURL(file)
        })
      }

      // Fast upload: Try both methods simultaneously and use whichever completes first
      const uploadPromises = [
        // Promise 1: Quick Supabase test (with timeout)
        new Promise(async (resolve, reject) => {
          try {
            const fileExt = file.name.split('.').pop()
            const fileName = `avatar-${user.id}-${Date.now()}.${fileExt}`
            const filePath = `avatars/${fileName}`

            // Quick timeout to avoid long waits
            const timeoutPromise = new Promise((_, timeoutReject) => {
              setTimeout(() => timeoutReject(new Error('Upload timeout')), 3000)
            })

            const uploadPromise = supabase.storage
              .from('avatars')
              .upload(filePath, file)

            const result = await Promise.race([uploadPromise, timeoutPromise])
            
            if (!result.error) {
              const { data: publicUrlData } = supabase.storage
                .from('avatars')
                .getPublicUrl(filePath)
              resolve(publicUrlData?.publicUrl)
            } else {
              reject(result.error)
            }
          } catch (err) {
            reject(err)
          }
        }),
        
        // Promise 2: Base64 conversion (always fast)
        convertToBase64(file)
      ]

      // Use the first method that completes successfully
      try {
        const result = await Promise.any(uploadPromises)
        setFormData(prev => ({
          ...prev,
          avatar_url: result
        }))
        setMessage({ type: 'success', text: 'Avatar uploaded successfully!' })
        return
      } catch (err) {
        // If both fail, try base64 as final fallback
        const base64DataUrl = await convertToBase64(file)
        setFormData(prev => ({
          ...prev,
          avatar_url: base64DataUrl
        }))
        setMessage({ type: 'success', text: 'Avatar uploaded successfully!' })
      }

    } catch (err) {
      console.error('Avatar upload exception:', err)
      setMessage({ 
        type: 'error', 
        text: `Upload failed: ${err.message}. Try using a smaller image or check your internet connection.` 
      })
    } finally {
      setUploading(false)
    }
  }

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      handleAvatarUpload(file)
    }
  }

  const removeAvatar = () => {
    setFormData(prev => ({
      ...prev,
      avatar_url: ''
    }))
  }

  const handleSave = async () => {
    setLoading(true)
    setMessage({ type: 'info', text: 'Saving changes...' })

    try {
      const updates = {
        full_name: formData.full_name.trim(),
        avatar_url: formData.avatar_url.trim() || null
      }
      
      console.log('Saving updates:', updates)
      console.log('Current form data:', formData)

      // Actually save to database first with retry logic
      let saveSuccess = false
      let retryCount = 0
      const maxRetries = 3

      while (!saveSuccess && retryCount < maxRetries) {
        try {
          retryCount++
          console.log(`Save attempt ${retryCount}/${maxRetries}`)
          
          const { data, error } = await updateProfile(updates)
          
          if (error) {
            console.error(`Save attempt ${retryCount} failed:`, error)
            if (retryCount === maxRetries) {
              throw error
            }
            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, 1000 * retryCount))
          } else {
            saveSuccess = true
            console.log('Save successful:', data)
            
            // Update form data with the new profile data
            if (data) {
              setFormData(prev => ({
                ...prev,
                full_name: data.full_name || prev.full_name,
                avatar_url: data.avatar_url || prev.avatar_url
              }))
            }
          }
        } catch (err) {
          console.error(`Save attempt ${retryCount} exception:`, err)
          if (retryCount === maxRetries) {
            throw err
          }
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 1000 * retryCount))
        }
      }

      if (saveSuccess) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' })
        setIsEditing(false)
        
        // Force refresh profile data to ensure UI is in sync
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('profileUpdated', {
            detail: { userId: user.id, profileData: updates }
          }))
        }, 500)
      } else {
        throw new Error('Failed to save after all retries')
      }

    } catch (err) {
      console.error('Save failed:', err)
      setMessage({ 
        type: 'error', 
        text: `Failed to save changes: ${err.message}. Please try again.` 
      })
      setIsEditing(true)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    // Reset form data to original values
    if (user) {
      const profile = profilesById?.[user?.id]
      setFormData({
        full_name: profile?.full_name || user?.user_metadata?.full_name || '',
        email: user?.email || '',
        avatar_url: profile?.avatar_url || user?.user_metadata?.avatar_url || ''
      })
    }
    setIsEditing(false)
    setMessage({ type: '', text: '' })
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <User className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-500 dark:text-gray-400">No user data available</p>
        </div>
      </div>
    )
  }

  // Debug logging
  console.log('UserSettings Debug:', {
    user: user?.id,
    profilesById: Object.keys(profilesById || {}),
    userProfile: profilesById?.[user?.id]
  })

  // Test storage connection on component mount
  useEffect(() => {
    const testStorage = async () => {
      try {
        const { data, error } = await supabase.storage.listBuckets()
        
        if (data) {
          const avatarsBucket = data.find(bucket => bucket.name === 'avatars')
          if (!avatarsBucket) {
            console.log('Avatars bucket not found - using fallback upload method')
          }
        }
      } catch (err) {
        console.log('Storage check failed - using fallback upload method')
      }
    }
    
    testStorage()
  }, [])

  const profile = profilesById?.[user?.id]

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center space-x-3 mb-6">
            <User className="h-6 w-6 text-gray-600 dark:text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              User Settings
            </h2>
          </div>

          {/* Message Display */}
          {message.text && (
            <div className={`mb-6 p-4 rounded-lg flex items-center space-x-2 ${
              message.type === 'error' 
                ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                : message.type === 'warning'
                ? 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800'
                : message.type === 'info'
                ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                : 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
            }`}>
              {message.type === 'error' ? (
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              ) : message.type === 'warning' ? (
                <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              ) : message.type === 'info' ? (
                <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              ) : (
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
              )}
              <p className={`text-sm ${
                message.type === 'error' 
                  ? 'text-red-800 dark:text-red-200'
                  : message.type === 'warning'
                  ? 'text-yellow-800 dark:text-yellow-200'
                  : message.type === 'info'
                  ? 'text-blue-800 dark:text-blue-200'
                  : 'text-green-800 dark:text-green-200'
              }`}>
                {message.text}
              </p>
            </div>
          )}

          {/* User Info Card */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 sm:p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Profile Information
              </h3>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center space-x-2 px-3 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                >
                  <Edit3 className="h-4 w-4" />
                  <span>Edit</span>
                </button>
              ) : (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
                  <button
                    onClick={handleCancel}
                    className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={loading}
                    className="flex items-center justify-center space-x-2 px-3 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                  >
                    <Save className="h-4 w-4" />
                    <span>{loading ? 'Saving...' : 'Save'}</span>
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your full name"
                  />
                ) : (
                  <p className="text-gray-900 dark:text-white">
                    {formData.full_name || 'Not set'}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email Address
                </label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <p className="text-gray-900 dark:text-white break-all">{user.email}</p>
                  </div>
                  <div className="flex justify-start">
                    <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                      Cannot be changed
                    </span>
                  </div>
                </div>
              </div>

              {/* Avatar */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Profile Picture
                </label>
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      {formData.avatar_url ? (
                        <div className="relative">
                          <img
                            src={formData.avatar_url}
                            alt="Avatar"
                            className="w-16 h-16 rounded-full object-cover"
                          />
                          <button
                            onClick={removeAvatar}
                            className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-white font-medium text-lg">
                          {(formData.full_name || 'U').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          Upload a new profile picture
                        </p>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              if (fileInputRef.current) {
                                fileInputRef.current.click()
                              }
                            }}
                            disabled={uploading}
                            className="flex items-center space-x-2 px-3 py-2 text-sm text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <Upload className="h-4 w-4" />
                            <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                          </button>
                        </div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleFileSelect}
                          className="hidden"
                          style={{ display: 'none' }}
                        />
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          Max 2MB, JPG/PNG/GIF (for faster uploads)
                        </p>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                        Or enter image URL:
                      </label>
                      <input
                        type="url"
                        name="avatar_url"
                        value={formData.avatar_url}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="https://example.com/avatar.jpg"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center space-x-3">
                    {formData.avatar_url ? (
                      <img
                        src={formData.avatar_url}
                        alt="Avatar"
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-white font-medium text-lg">
                        {(formData.full_name || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="text-gray-900 dark:text-white font-medium">
                        {formData.avatar_url ? 'Custom avatar' : 'Default avatar'}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {formData.avatar_url ? 'Click Edit to change' : 'Click Edit to upload'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Account Details */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                  Account Details
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Member since:</span>
                    <span className="text-sm text-gray-900 dark:text-white">
                      {formatDate(user.created_at)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">User ID:</span>
                    <span className="text-sm text-gray-900 dark:text-white font-mono">
                      {user.id.slice(0, 8)}...
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserSettings
