import React, { useState, useEffect, useRef } from 'react'
import { FileText, Upload, Download, Trash2, Eye, Calendar, User, ArrowUp } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import PaperUploadHelper from './PaperUploadHelper'

const PapersList = () => {
  const [papers, setPapers] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [showScrollTop, setShowScrollTop] = useState(false)
  const fileInputRef = useRef(null)
  const scrollContainerRef = useRef(null)
  const { user } = useAuth()

  // Fetch papers from database
  useEffect(() => {
    fetchPapers()
  }, [])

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

  const fetchPapers = async () => {
    try {
      const { data, error } = await supabase
        .from('papers')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching papers:', error)
        setMessage({ type: 'error', text: 'Failed to load papers' })
      } else {
        setPapers(data || [])
      }
    } catch (err) {
      console.error('Error fetching papers:', err)
      setMessage({ type: 'error', text: 'Failed to load papers' })
    } finally {
      setLoading(false)
    }
  }

  const handleUploadSuccess = (newPaper) => {
    setPapers(prev => [newPaper, ...prev])
  }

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
          setPapers(prev => [data, ...prev])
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

  const handleDownload = async (paper) => {
    try {
      // Create a temporary link to download the file
      const link = document.createElement('a')
      link.href = paper.file_url
      link.download = paper.file_name
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      console.error('Download error:', err)
      setMessage({ type: 'error', text: 'Failed to download file' })
    }
  }

  const handleDelete = async (paperId) => {
    if (!confirm('Are you sure you want to delete this paper?')) return

    try {
      const { error } = await supabase
        .from('papers')
        .delete()
        .eq('id', paperId)

      if (error) {
        console.error('Delete error:', error)
        setMessage({ type: 'error', text: 'Failed to delete paper' })
      } else {
        setMessage({ type: 'success', text: 'Paper deleted successfully!' })
        setPapers(prev => prev.filter(p => p.id !== paperId))
      }
    } catch (err) {
      console.error('Delete exception:', err)
      setMessage({ type: 'error', text: 'An unexpected error occurred' })
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400 animate-pulse" />
          <p className="text-gray-500 dark:text-gray-400">Loading papers...</p>
        </div>
      </div>
    )
  }

  return (
    <div 
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto p-4 sm:p-6 h-full scroll-smooth"
      onScroll={handleScroll}
    >
      <div className="max-w-4xl mx-auto pb-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <FileText className="h-6 w-6 text-gray-600 dark:text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Papers ({papers.length})
            </h2>
          </div>
          
          {/* Upload Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            <span>{uploading ? 'Uploading...' : 'Upload Paper'}</span>
          </button>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Message Display */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-lg flex items-center space-x-2 ${
            message.type === 'error' 
              ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
              : message.type === 'info'
              ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
              : 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
          }`}>
            <p className={`text-sm ${
              message.type === 'error' 
                ? 'text-red-800 dark:text-red-200'
                : message.type === 'info'
                ? 'text-blue-800 dark:text-blue-200'
                : 'text-green-800 dark:text-green-200'
            }`}>
              {message.text}
            </p>
          </div>
        )}

        {/* Upload Helper for Chemistry Paper */}
        <PaperUploadHelper onUploadSuccess={handleUploadSuccess} />

        {/* Papers List */}
        {papers.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No papers uploaded yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Upload your first PDF document to get started
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Upload className="h-4 w-4" />
              <span>Upload Paper</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {papers.map((paper) => (
              <div
                key={paper.id}
                className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3 mb-2">
                      <FileText className="h-8 w-8 text-red-500 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white truncate">
                          {paper.title}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {paper.file_name}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400 mb-3">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(paper.created_at)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <User className="h-4 w-4" />
                        <span>{paper.uploaded_by_name}</span>
                      </div>
                      <span>{formatFileSize(paper.file_size)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => handleDownload(paper)}
                      className="flex items-center space-x-1 px-3 py-2 text-sm text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download</span>
                    </button>
                    
                    {paper.uploaded_by === user?.id && (
                      <button
                        onClick={() => handleDelete(paper.id)}
                        className="flex items-center space-x-1 px-3 py-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 bg-green-600 hover:bg-green-700 text-white p-3 rounded-full shadow-lg transition-all duration-300 z-50"
          title="Scroll to top"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  )
}

export default PapersList
