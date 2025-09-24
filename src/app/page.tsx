'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Users, Database } from 'lucide-react'

export default function Home() {
  const router = useRouter()
  const [isSeeded, setIsSeeded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isChecking, setIsChecking] = useState(true)
  const [credentials, setCredentials] = useState<string[]>([])

  // Check if database is already seeded when component loads
  useEffect(() => {
    checkDatabaseStatus()
  }, [])

  const checkDatabaseStatus = async () => {
    try {
      const response = await fetch('/api/seed', {
        method: 'POST',
      })
      const data = await response.json()
      
      if (response.ok) {
        // If response is successful and contains message about already seeded
        if (data.message === 'Database already seeded') {
          setIsSeeded(true)
          setCredentials(data.credentials || [
            'Admin: admin@cvmanagement.com / admin123',
            'Sub-Admin: subadmin@cvmanagement.com / subadmin123', 
            'User: user@cvmanagement.com / user123'
          ])
        } else if (data.message === 'Database seeded successfully') {
          setIsSeeded(true)
          setCredentials(data.credentials || [])
        }
      }
    } catch (error) {
      console.error('Error checking database status:', error)
    } finally {
      setIsChecking(false)
    }
  }

  const seedDatabase = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/seed', {
        method: 'POST',
      })
      const data = await response.json()
      
      if (response.ok) {
        setIsSeeded(true)
        setCredentials(data.credentials || [])
      } else {
        alert('Error: ' + data.error)
      }
    } catch (error) {
      alert('Failed to seed database')
    } finally {
      setIsLoading(false)
    }
  }

  // Show loading spinner while checking database status
  if (isChecking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحقق من حالة قاعدة البيانات...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8 text-center">
        <div>
          <div className="mx-auto h-20 w-20 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
            <FileText className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-3">
            نظام إدارة السير الذاتية
          </h1>
          <p className="text-gray-600 text-lg">
            نظام شامل لإدارة السير الذاتية مع إمكانيات التعاون المباشر
          </p>
        </div>

        {!isSeeded ? (
          <div className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center">
                <Database className="h-5 w-5 text-yellow-600 ml-2" />
                <p className="text-sm text-yellow-800">
                  يجب إعداد قاعدة البيانات أولاً
                </p>
              </div>
            </div>
            
            <button
              onClick={seedDatabase}
              disabled={isLoading}
              className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <Users className="h-5 w-5 ml-2" />
              {isLoading ? 'جاري إعداد قاعدة البيانات...' : 'إعداد قاعدة البيانات'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-800 font-medium">
                تم إعداد قاعدة البيانات بنجاح!
              </p>
            </div>

            {credentials.length > 0 && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-900 mb-2">بيانات تسجيل الدخول:</h3>
                <div className="space-y-1">
                  {credentials.map((cred, index) => (
                    <p key={index} className="text-xs text-gray-600 font-mono">
                      {cred}
                    </p>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => router.push('/login')}
              className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              تسجيل الدخول
            </button>
          </div>
        )}

        <div className="text-center">
          <p className="text-xs text-gray-500">
            نظام إدارة السير الذاتية © 2024
          </p>
        </div>
      </div>
    </div>
  )
}
