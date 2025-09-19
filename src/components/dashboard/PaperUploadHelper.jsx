import React, { useState } from 'react'
import { Upload, FileText, CheckCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'

const PaperUploadHelper = ({ onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const { user } = useAuth()

  const handleFileUpload = async (file) => {
    if (!file || !user) return

    // Validate file type
    if (file.type !== 'application/pdf') {
      setMessage({ type: 'error', text: 'Please select a PDF file' })
      return
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'File size must be less than 10MB' })
      return
    }

    setUploading(true)
    setMessage({ type: 'info', text: 'Uploading paper...' })

    try {
      // Generate unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `paper-${user.id}-${Date.now()}.${fileExt}`
      const filePath = `papers/${fileName}`

      // Upload to Supabase storage
      const { error: uploadError } = await supabase.storage
        .from('papers')
        .upload(filePath, file)

      if (uploadError) {
        console.error('Upload error:', uploadError)
        setMessage({ type: 'error', text: `Failed to upload file: ${uploadError.message}` })
        return
      }

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from('papers')
        .getPublicUrl(filePath)

      if (publicUrlData?.publicUrl) {
        // Save paper info to database
        const { data, error: dbError } = await supabase
          .from('papers')
          .insert([{
            title: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
            file_name: file.name,
            file_url: publicUrlData.publicUrl,
            file_size: file.size,
            uploaded_by: user.id,
            uploaded_by_name: user.user_metadata?.full_name || user.email
          }])
          .select()
          .single()

        if (dbError) {
          console.error('Database error:', dbError)
          setMessage({ type: 'error', text: 'Failed to save paper info' })
        } else {
          setMessage({ type: 'success', text: 'Paper uploaded successfully!' })
          if (onUploadSuccess) {
            onUploadSuccess(data)
          }
        }
      } else {
        setMessage({ type: 'error', text: 'Failed to get file URL' })
      }
    } catch (err) {
      console.error('Upload exception:', err)
      setMessage({ type: 'error', text: 'An unexpected error occurred' })
    } finally {
      setUploading(false)
    }
  }

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileUpload(file)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
      <div className="text-center">
        <FileText className="h-12 w-12 mx-auto mb-4 text-blue-500" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          Upload Papers
        </h3>
        <p className="text-gray-500 dark:text-gray-400 mb-4">
          Select PDF files to upload
        </p>
        
        <div className="flex flex-col items-center space-y-4">
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileSelect}
            className="hidden"
            id="chemistry-upload"
          />
          <label
            htmlFor="chemistry-upload"
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg cursor-pointer transition-colors ${
              uploading
                ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            <Upload className="h-5 w-5" />
            <span>{uploading ? 'Uploading...' : 'Select Papers'}</span>
          </label>
          
          {message.text && (
            <div className={`flex items-center space-x-2 ${
              message.type === 'error' 
                ? 'text-red-600 dark:text-red-400'
                : message.type === 'info'
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-green-600 dark:text-green-400'
            }`}>
              {message.type === 'success' && <CheckCircle className="h-5 w-5" />}
              <span className="text-sm">{message.text}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PaperUploadHelper
