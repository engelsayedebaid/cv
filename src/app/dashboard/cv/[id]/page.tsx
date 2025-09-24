'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { toast } from 'react-hot-toast'
import { CVStatus, Priority, Role } from '@prisma/client'
import { 
  ArrowLeft, 
  Save, 
  FileText, 
  User, 
  Mail, 
  Phone, 
  Briefcase,
  Calendar,
  GraduationCap,
  Award,
  FileEdit,
  Clock,
  Trash2
} from 'lucide-react'
import RichTextEditor from '@/components/RichTextEditor'

interface CV {
  id: string
  fullName: string
  email?: string
  phone?: string
  position?: string
  experience?: string
  education?: string
  skills?: string
  summary?: string
  content?: string
  status: CVStatus
  priority: Priority
  notes?: string
  createdAt: string
  updatedAt: string
  createdBy: {
    name: string
    email: string
  }
  updatedBy?: {
    name: string
    email: string
  }
  versions?: Array<{
    id: string
    version: number
    createdAt: string
  }>
}

interface User {
  id: string
  email: string
  name: string
  role: Role
}

export default function CVDetailPage() {
  const router = useRouter()
  const params = useParams()
  const cvId = params.id as string

  const [user, setUser] = useState<User | null>(null)
  const [cv, setCv] = useState<CV | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    position: '',
    experience: '',
    education: '',
    skills: '',
    summary: '',
    status: CVStatus.NEW,
    priority: Priority.MEDIUM,
    notes: '',
  })
  const [content, setContent] = useState('')

  useEffect(() => {
    checkAuth()
    if (cvId) {
      fetchCV()
    }
  }, [cvId])

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me')
      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
      } else {
        router.push('/login')
      }
    } catch (error) {
      router.push('/login')
    }
  }

  const fetchCV = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      const response = await fetch(`/api/cvs/${cvId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setCv(data.cv)
        setContent(data.cv.content || '')
        setFormData({
          fullName: data.cv.fullName || '',
          email: data.cv.email || '',
          phone: data.cv.phone || '',
          position: data.cv.position || '',
          experience: data.cv.experience || '',
          education: data.cv.education || '',
          skills: data.cv.skills || '',
          summary: data.cv.summary || '',
          status: data.cv.status,
          priority: data.cv.priority,
          notes: data.cv.notes || '',
        })
      } else {
        toast.error('فشل في تحميل السيرة الذاتية')
        router.push('/dashboard')
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء تحميل البيانات')
      router.push('/dashboard')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    if (!cv) return

    setIsSaving(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      const response = await fetch(`/api/cvs/${cvId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          content,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setCv(data.cv)
        setIsEditing(false)
        toast.success('تم حفظ التغييرات بنجاح')
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'فشل في حفظ التغييرات')
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء الحفظ')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!cv || !confirm('هل أنت متأكد من حذف هذه السيرة الذاتية؟')) {
      return
    }

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      const response = await fetch(`/api/cvs/${cvId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        toast.success('تم حذف السيرة الذاتية بنجاح')
        router.push('/dashboard')
      } else {
        toast.error('فشل في حذف السيرة الذاتية')
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء الحذف')
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const getStatusColor = (status: CVStatus) => {
    switch (status) {
      case CVStatus.NEW:
        return 'bg-blue-100 text-blue-800'
      case CVStatus.BOOKED:
        return 'bg-yellow-100 text-yellow-800'
      case CVStatus.HIRED:
        return 'bg-green-100 text-green-800'
      case CVStatus.REJECTED:
        return 'bg-red-100 text-red-800'
      case CVStatus.RETURNED:
        return 'bg-orange-100 text-orange-800'
      case CVStatus.ARCHIVED:
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: CVStatus) => {
    switch (status) {
      case CVStatus.NEW:
        return 'جديد'
      case CVStatus.BOOKED:
        return 'محجوز'
      case CVStatus.HIRED:
        return 'متعاقد'
      case CVStatus.REJECTED:
        return 'مرفوض'
      case CVStatus.RETURNED:
        return 'معاد'
      case CVStatus.ARCHIVED:
        return 'مؤرشف'
      default:
        return status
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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (!cv) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">السيرة الذاتية غير موجودة</h2>
          <button
            onClick={() => router.push('/dashboard')}
            className="mt-4 text-indigo-600 hover:text-indigo-800"
          >
            العودة للوحة التحكم
          </button>
        </div>
      </div>
    )
  }

  const canEdit = user && (user.role === Role.ADMIN || user.role === Role.SUB_ADMIN)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Enhanced Header */}
      <header className="bg-white/95 backdrop-blur-sm shadow-lg border-b border-gray-200/50 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center">
              <button
                onClick={() => router.back()}
                className="ml-4 p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="flex items-center bg-gradient-to-r from-indigo-600 to-purple-600 p-3 rounded-xl ml-3">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <div className="mr-4">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  {cv.fullName}
                </h1>
                <p className="text-sm text-gray-600 font-medium">{cv.position || 'غير محدد'}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className={`px-4 py-2 text-sm font-semibold rounded-full shadow-sm ${getStatusColor(cv.status)}`}>
                  {getStatusText(cv.status)}
                </span>
                <span className={`px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700`}>
                  {getPriorityText(cv.priority)}
                </span>
              </div>
              {canEdit && (
                <div className="flex items-center space-x-3">
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
                    >
                      <FileEdit className="h-4 w-4 ml-2" />
                      تعديل
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 shadow-sm hover:shadow-md transition-all duration-200"
                      >
                        إلغاء
                      </button>
                      <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
                      >
                        <Save className="h-4 w-4 ml-2" />
                        {isSaving ? 'جاري الحفظ...' : 'حفظ'}
                      </button>
                    </>
                  )}
                  <button
                    onClick={handleDelete}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
                  >
                    <Trash2 className="h-4 w-4 ml-2" />
                    حذف
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Personal Information */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 space-y-6 hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center mb-6">
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-3 rounded-xl ml-3">
                  <User className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  المعلومات الشخصية
                </h3>
              </div>
              
              <div className="space-y-6">
                <div className="bg-gray-50/50 rounded-xl p-4 border border-gray-200/50 hover:border-indigo-300/50 transition-all duration-200">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">الاسم الكامل</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm transition-all duration-200"
                      dir="rtl"
                    />
                  ) : (
                    <div className="flex items-center text-gray-900 font-medium">
                      <User className="h-5 w-5 text-indigo-500 ml-3" />
                      <span className="text-lg">{cv.fullName}</span>
                    </div>
                  )}
                </div>

                <div className="bg-gray-50/50 rounded-xl p-4 border border-gray-200/50 hover:border-indigo-300/50 transition-all duration-200">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">البريد الإلكتروني</label>
                  {isEditing ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm transition-all duration-200"
                      dir="rtl"
                    />
                  ) : (
                    <div className="flex items-center text-gray-900">
                      <Mail className="h-5 w-5 text-indigo-500 ml-3" />
                      <span className="font-medium">{cv.email || 'غير محدد'}</span>
                    </div>
                  )}
                </div>

                <div className="bg-gray-50/50 rounded-xl p-4 border border-gray-200/50 hover:border-indigo-300/50 transition-all duration-200">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">رقم الهاتف</label>
                  {isEditing ? (
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm transition-all duration-200"
                      dir="rtl"
                    />
                  ) : (
                    <div className="flex items-center text-gray-900">
                      <Phone className="h-5 w-5 text-indigo-500 ml-3" />
                      <span className="font-medium">{cv.phone || 'غير محدد'}</span>
                    </div>
                  )}
                </div>

                <div className="bg-gray-50/50 rounded-xl p-4 border border-gray-200/50 hover:border-indigo-300/50 transition-all duration-200">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">المنصب المطلوب</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="position"
                      value={formData.position}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm transition-all duration-200"
                      dir="rtl"
                    />
                  ) : (
                    <div className="flex items-center text-gray-900">
                      <Briefcase className="h-5 w-5 text-indigo-500 ml-3" />
                      <span className="font-medium">{cv.position || 'غير محدد'}</span>
                    </div>
                  )}
                </div>

                <div className="bg-gray-50/50 rounded-xl p-4 border border-gray-200/50 hover:border-indigo-300/50 transition-all duration-200">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">سنوات الخبرة</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="experience"
                      value={formData.experience}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm transition-all duration-200"
                      dir="rtl"
                    />
                  ) : (
                    <div className="flex items-center text-gray-900">
                      <Calendar className="h-5 w-5 text-indigo-500 ml-3" />
                      <span className="font-medium">{cv.experience || 'غير محدد'}</span>
                    </div>
                  )}
                </div>

                {isEditing && (
                  <>
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200/50">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">الحالة</label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm transition-all duration-200"
                      >
                        <option value={CVStatus.NEW}>جديد</option>
                        <option value={CVStatus.BOOKED}>محجوز</option>
                        <option value={CVStatus.HIRED}>متعاقد</option>
                        <option value={CVStatus.REJECTED}>مرفوض</option>
                        <option value={CVStatus.RETURNED}>معاد</option>
                        <option value={CVStatus.ARCHIVED}>مؤرشف</option>
                      </select>
                    </div>

                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200/50">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">الأولوية</label>
                      <select
                        name="priority"
                        value={formData.priority}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm transition-all duration-200"
                      >
                        <option value={Priority.LOW}>منخفضة</option>
                        <option value={Priority.MEDIUM}>متوسطة</option>
                        <option value={Priority.HIGH}>عالية</option>
                        <option value={Priority.URGENT}>عاجلة</option>
                      </select>
                    </div>
                  </>
                )}
              </div>

              {/* Metadata */}
              <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-6 border border-gray-200/50 mt-6">
                <div className="flex items-center mb-4">
                  <div className="bg-gradient-to-r from-gray-500 to-slate-600 p-2 rounded-lg ml-3">
                    <Clock className="h-5 w-5 text-white" />
                  </div>
                  <h4 className="text-lg font-semibold text-gray-800">معلومات النظام</h4>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center text-gray-600">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full ml-3"></div>
                    <span className="font-medium">تم الإنشاء:</span>
                    <span className="mr-2">{new Date(cv.createdAt).toLocaleDateString('ar-SA')}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full ml-3"></div>
                    <span className="font-medium">بواسطة:</span>
                    <span className="mr-2">{cv.createdBy.name}</span>
                  </div>
                  {cv.updatedAt !== cv.createdAt && (
                    <div className="flex items-center text-gray-600">
                      <div className="w-2 h-2 bg-orange-500 rounded-full ml-3"></div>
                      <span className="font-medium">آخر تحديث:</span>
                      <span className="mr-2">{new Date(cv.updatedAt).toLocaleDateString('ar-SA')}</span>
                      {cv.updatedBy && (
                        <>
                          <span className="font-medium">بواسطة:</span>
                          <span className="mr-2">{cv.updatedBy.name}</span>
                        </>
                      )}
                    </div>
                  )}
                  {cv.versions && cv.versions.length > 0 && (
                    <div className="flex items-center text-gray-600">
                      <div className="w-2 h-2 bg-purple-500 rounded-full ml-3"></div>
                      <span className="font-medium">الإصدارات:</span>
                      <span className="mr-2">{cv.versions.length}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Professional Summary */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center mb-6">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-3 rounded-xl ml-3">
                  <GraduationCap className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  المؤهل العلمي والمهارات
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200/50">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">المؤهل العلمي</label>
                  {isEditing ? (
                    <textarea
                      name="education"
                      value={formData.education}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm transition-all duration-200 resize-none"
                      dir="rtl"
                    />
                  ) : (
                    <div className="text-gray-900 whitespace-pre-wrap font-medium leading-relaxed">
                      {cv.education || 'غير محدد'}
                    </div>
                  )}
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200/50">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">المهارات</label>
                  {isEditing ? (
                    <textarea
                      name="skills"
                      value={formData.skills}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm transition-all duration-200 resize-none"
                      dir="rtl"
                    />
                  ) : (
                    <div className="text-gray-900 whitespace-pre-wrap font-medium leading-relaxed">
                      {cv.skills || 'غير محدد'}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center mb-6">
                <div className="bg-gradient-to-r from-orange-500 to-red-600 p-3 rounded-xl ml-3">
                  <Award className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  الملخص المهني
                </h3>
              </div>
              {isEditing ? (
                <textarea
                  name="summary"
                  value={formData.summary}
                  onChange={handleInputChange}
                  rows={5}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm transition-all duration-200 resize-none"
                  dir="rtl"
                />
              ) : (
                <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-200/50">
                  <div className="text-gray-900 whitespace-pre-wrap font-medium leading-relaxed text-lg">
                    {cv.summary || 'غير محدد'}
                  </div>
                </div>
              )}
            </div>

            {/* Rich Text Content */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center mb-6">
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-3 rounded-xl ml-3">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  المحتوى التفصيلي
                </h3>
              </div>
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-200/50">
                <RichTextEditor
                  content={content}
                  onChange={setContent}
                  onSave={isEditing ? handleSave : undefined}
                  cvId={cvId}
                  userId={user?.id}
                  userName={user?.name}
                  isReadOnly={!isEditing}
                />
              </div>
            </div>

            {/* Notes */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8 hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center mb-6">
                <div className="bg-gradient-to-r from-gray-500 to-slate-600 p-3 rounded-xl ml-3">
                  <FileEdit className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  ملاحظات
                </h3>
              </div>
              {isEditing ? (
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm transition-all duration-200 resize-none"
                  dir="rtl"
                  placeholder="أي ملاحظات إضافية..."
                />
              ) : (
                <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl p-6 border border-gray-200/50">
                  <div className="text-gray-900 whitespace-pre-wrap font-medium leading-relaxed">
                    {cv.notes || 'لا توجد ملاحظات'}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
