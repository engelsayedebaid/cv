'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import { Priority } from '@prisma/client'
import { ArrowLeft, Save, FileText } from 'lucide-react'

export default function AddCVPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    position: '',
    experience: '',
    education: '',
    skills: '',
    summary: '',
    previousEmployment: '',
    priority: Priority.MEDIUM,
    notes: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.fullName.trim()) {
      toast.error('الاسم الكامل مطلوب')
      return
    }

    setIsLoading(true)

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      const response = await fetch('/api/cvs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const data = await response.json()
        toast.success('تم إضافة السيرة الذاتية بنجاح')
        router.push(`/dashboard/cv/${data.cv.id}`)
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'فشل في إضافة السيرة الذاتية')
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء إضافة السيرة الذاتية')
    } finally {
      setIsLoading(false)
    }
  }

  const getPriorityText = (priority: Priority) => {
    switch (priority) {
      case Priority.LOW:
        return 'منخفضة'
      case Priority.MEDIUM:
        return 'متوسطة'
      case Priority.HIGH:
        return 'عالية'
      case Priority.URGENT:
        return 'عاجلة'
      default:
        return priority
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center py-6">
            <button
              onClick={() => router.back()}
              className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <FileText className="h-6 w-6 text-gray-700 ml-3" />
            <h1 className="text-2xl font-semibold text-gray-900">إضافة سيرة ذاتية جديدة</h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Personal Information */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">المعلومات الشخصية</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                  الاسم الكامل *
                </label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  value={formData.fullName}
                  onChange={handleChange}
                  dir="rtl"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  value={formData.email}
                  onChange={handleChange}
                  dir="rtl"
                />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                  رقم الهاتف
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  value={formData.phone}
                  onChange={handleChange}
                  dir="rtl"
                />
              </div>
              <div>
                <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-2">
                  المنصب المطلوب
                </label>
                <input
                  type="text"
                  id="position"
                  name="position"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  value={formData.position}
                  onChange={handleChange}
                  dir="rtl"
                />
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">المعلومات المهنية</h3>
            <div className="space-y-6">
              <div>
                <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-2">
                  سنوات الخبرة
                </label>
                <input
                  type="text"
                  id="experience"
                  name="experience"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  value={formData.experience}
                  onChange={handleChange}
                  dir="rtl"
                  placeholder="مثال: 3-5 سنوات"
                />
              </div>
              <div>
                <label htmlFor="education" className="block text-sm font-medium text-gray-700 mb-2">
                  المؤهل العلمي
                </label>
                <textarea
                  id="education"
                  name="education"
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 resize-none"
                  value={formData.education}
                  onChange={handleChange}
                  dir="rtl"
                  placeholder="بكالوريوس في علوم الحاسوب - جامعة..."
                />
              </div>
              <div>
                <label htmlFor="skills" className="block text-sm font-medium text-gray-700 mb-2">
                  المهارات
                </label>
                <textarea
                  id="skills"
                  name="skills"
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 resize-none"
                  value={formData.skills}
                  onChange={handleChange}
                  dir="rtl"
                  placeholder="JavaScript, React, Node.js, إدارة المشاريع..."
                />
              </div>
              <div>
                <label htmlFor="previousEmployment" className="block text-sm font-medium text-gray-700 mb-2">
                  الخبرة خارج البلاد
                </label>
                <textarea
                  id="previousEmployment"
                  name="previousEmployment"
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 resize-none"
                  value={formData.previousEmployment}
                  onChange={handleChange}
                  dir="rtl"
                  placeholder="اكتب تفاصيل الخبرة خارج البلاد (البلد، المدة، نوع العمل)..."
                />
              </div>
              <div>
                <label htmlFor="summary" className="block text-sm font-medium text-gray-700 mb-2">
                  ملخص مهني
                </label>
                <textarea
                  id="summary"
                  name="summary"
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 resize-none"
                  value={formData.summary}
                  onChange={handleChange}
                  dir="rtl"
                  placeholder="ملخص موجز عن الخبرات والإنجازات المهنية..."
                />
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">معلومات إضافية</h3>
            <div className="space-y-6">
              <div>
                <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-2">
                  الأولوية
                </label>
                <select
                  id="priority"
                  name="priority"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  value={formData.priority}
                  onChange={handleChange}
                >
                  <option value={Priority.LOW}>{getPriorityText(Priority.LOW)}</option>
                  <option value={Priority.MEDIUM}>{getPriorityText(Priority.MEDIUM)}</option>
                  <option value={Priority.HIGH}>{getPriorityText(Priority.HIGH)}</option>
                  <option value={Priority.URGENT}>{getPriorityText(Priority.URGENT)}</option>
                </select>
              </div>
              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                  ملاحظات
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 resize-none"
                  value={formData.notes}
                  onChange={handleChange}
                  dir="rtl"
                  placeholder="أي ملاحظات إضافية..."
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-3 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center px-8 py-3 border border-transparent text-sm font-semibold rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Save className="h-4 w-4 ml-2" />
              {isLoading ? 'جاري الحفظ...' : 'حفظ السيرة الذاتية'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}