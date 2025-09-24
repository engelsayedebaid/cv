'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import { CVStatus, Priority, Role } from '@prisma/client'
import { 
  Search, 
  Filter, 
  Plus, 
  FileText, 
  User, 
  Phone, 
  Mail, 
  Calendar,
  MoreVertical,
  Edit,
  Trash2,
  Download,
  UserCheck,
  UserX,
  Activity
} from 'lucide-react'

interface CV {
  id: string
  fullName: string
  fullNameArabic?: string
  email?: string
  phone?: string
  referenceCode?: string
  
  // Employment Details
  monthlySalary?: string
  contractPeriod?: string
  position?: string
  
  // Passport Information
  passportNumber?: string
  passportIssueDate?: string
  passportExpiryDate?: string
  passportIssuePlace?: string
  
  // Personal Information
  nationality?: string
  religion?: string
  dateOfBirth?: string
  placeOfBirth?: string
  livingTown?: string
  maritalStatus?: string
  numberOfChildren?: number
  weight?: string
  height?: string
  complexion?: string
  age?: number
  
  // Languages and Education
  englishLevel?: string
  arabicLevel?: string
  
  // Skills and Experiences
  babySitting?: string
  childrenCare?: string
  tutoring?: string
  disabledCare?: string
  cleaning?: string
  washing?: string
  ironing?: string
  arabicCooking?: string
  sewing?: string
  driving?: string
  
  // Previous Employment
  previousEmployment?: string
  
  // Profile Image
  profileImage?: string
  
  // Legacy fields
  experience?: string
  education?: string
  skills?: string
  summary?: string
  content?: string
  notes?: string
  attachments?: string
  
  // System fields
  status: CVStatus
  priority: Priority
  source?: string
  createdAt: string
  updatedAt: string
  createdBy: {
    name: string
    email: string
  }
}

interface User {
  id: string
  email: string
  name: string
  role: Role
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [cvs, setCvs] = useState<CV[]>([])
  const [filteredCvs, setFilteredCvs] = useState<CV[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<CVStatus | 'ALL'>('ALL')
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'ALL'>('ALL')
  const [nationalityFilter, setNationalityFilter] = useState<string>('ALL')
  const [skillFilter, setSkillFilter] = useState<string>('ALL')
  const [maritalStatusFilter, setMaritalStatusFilter] = useState<string>('ALL')
  const [ageFilter, setAgeFilter] = useState<string>('ALL')
  const router = useRouter()

  useEffect(() => {
    checkAuth()
    fetchCVs()
  }, [])

  useEffect(() => {
    filterCVs()
  }, [cvs, searchTerm, statusFilter, priorityFilter, nationalityFilter, skillFilter, maritalStatusFilter, ageFilter])

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
      } else {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        router.push('/login')
      }
    } catch (error) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      router.push('/login')
    }
  }

  const fetchCVs = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      const response = await fetch('/api/cvs', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setCvs(data.cvs || [])
      } else if (response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        router.push('/login')
      } else {
        toast.error('فشل في تحميل السير الذاتية')
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء تحميل البيانات')
    } finally {
      setIsLoading(false)
    }
  }

  const filterCVs = () => {
    let filtered = cvs

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(cv =>
        // الحقول الأساسية
        cv.fullName.toLowerCase().includes(searchLower) ||
        cv.fullNameArabic?.toLowerCase().includes(searchLower) ||
        cv.email?.toLowerCase().includes(searchLower) ||
        cv.phone?.includes(searchTerm) ||
        cv.position?.toLowerCase().includes(searchLower) ||
        cv.referenceCode?.toLowerCase().includes(searchLower) ||
        
        // تفاصيل التوظيف
        cv.monthlySalary?.toLowerCase().includes(searchLower) ||
        cv.contractPeriod?.toLowerCase().includes(searchLower) ||
        
        // بيانات جواز السفر
        cv.passportNumber?.toLowerCase().includes(searchLower) ||
        cv.passportIssuePlace?.toLowerCase().includes(searchLower) ||
        
        // المعلومات الشخصية
        cv.nationality?.toLowerCase().includes(searchLower) ||
        cv.religion?.toLowerCase().includes(searchLower) ||
        cv.placeOfBirth?.toLowerCase().includes(searchLower) ||
        cv.livingTown?.toLowerCase().includes(searchLower) ||
        cv.complexion?.toLowerCase().includes(searchLower) ||
        
        // المهارات والخبرات
        cv.experience?.toLowerCase().includes(searchLower) ||
        cv.education?.toLowerCase().includes(searchLower) ||
        cv.skills?.toLowerCase().includes(searchLower) ||
        cv.summary?.toLowerCase().includes(searchLower) ||
        cv.notes?.toLowerCase().includes(searchLower) ||
        
        // البحث في الخبرة السابقة (JSON)
        cv.previousEmployment?.toLowerCase().includes(searchLower)
      )
    }

    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(cv => cv.status === statusFilter)
    }

    if (priorityFilter !== 'ALL') {
      filtered = filtered.filter(cv => cv.priority === priorityFilter)
    }

    // فلتر الجنسية
    if (nationalityFilter !== 'ALL') {
      filtered = filtered.filter(cv => cv.nationality === nationalityFilter)
    }

    // فلتر المهارات
    if (skillFilter !== 'ALL') {
      filtered = filtered.filter(cv => {
        const skills = [cv.cleaning, cv.washing, cv.ironing, cv.arabicCooking, cv.childrenCare, cv.babySitting]
        return skills.includes(skillFilter as any)
      })
    }

    // فلتر الحالة الاجتماعية
    if (maritalStatusFilter !== 'ALL') {
      filtered = filtered.filter(cv => cv.maritalStatus === maritalStatusFilter)
    }

    // فلتر العمر
    if (ageFilter !== 'ALL') {
      filtered = filtered.filter(cv => {
        if (!cv.age) return false
        switch (ageFilter) {
          case '18-25': return cv.age >= 18 && cv.age <= 25
          case '26-35': return cv.age >= 26 && cv.age <= 35
          case '36-45': return cv.age >= 36 && cv.age <= 45
          case '46+': return cv.age >= 46
          default: return true
        }
      })
    }

    setFilteredCvs(filtered)
  }

  const handleStatusChange = async (cvId: string, newStatus: CVStatus) => {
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
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        toast.success('تم تحديث الحالة بنجاح')
        fetchCVs()
      } else if (response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        router.push('/login')
      } else {
        toast.error('فشل في تحديث الحالة')
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء تحديث الحالة')
    }
  }

  const handleDelete = async (cvId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه السيرة الذاتية؟')) {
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
        fetchCVs()
      } else if (response.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        router.push('/login')
      } else {
        toast.error('فشل في حذف السيرة الذاتية')
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء الحذف')
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/login')
    } catch (error) {
      toast.error('حدث خطأ أثناء تسجيل الخروج')
    }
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

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case Priority.LOW:
        return 'bg-gray-100 text-gray-800'
      case Priority.MEDIUM:
        return 'bg-blue-100 text-blue-800'
      case Priority.HIGH:
        return 'bg-orange-100 text-orange-800'
      case Priority.URGENT:
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-indigo-600 ml-3" />
              <h1 className="text-2xl font-bold text-gray-900">نظام إدارة السير الذاتية</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">مرحباً، {user?.name}</span>
              <button
                onClick={() => router.push('/dashboard/activity')}
                className="bg-gray-600 text-white px-4 py-2 rounded-md text-sm hover:bg-gray-700 transition-colors"
              >
                سجل النشاط
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-4 py-2 rounded-md text-sm hover:bg-red-700 transition-colors"
              >
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Controls */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/dashboard/add-cv-alqaeid')}
                className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors flex items-center"
              >
                <Plus className="h-4 w-4 ml-2" />
                إضافة سيرة ذاتية - قالب القعيد
              </button>
              <button
                onClick={() => router.push('/dashboard/add-cv')}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center"
              >
                <Plus className="h-4 w-4 ml-2" />
                إضافة سيرة ذاتية (بسيط)
              </button>
              <button
                onClick={() => router.push('/dashboard/import-alqaeid')}
                className="bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700 transition-colors"
              >
                استيراد قالب القعيد
              </button>
              <button
                onClick={() => router.push('/dashboard/import')}
                className="bg-teal-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-teal-700 transition-colors"
              >
                استيراد بسيط
              </button>
              <button
                onClick={() => router.push('/dashboard/activity')}
                className="bg-purple-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-purple-700 transition-colors flex items-center"
              >
                <Activity className="h-4 w-4 ml-2" />
                سجل النشاط
              </button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">البحث والتصفية</h3>
            
            {/* Search Bar */}
            <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                  placeholder="البحث في جميع بيانات السير الذاتية (الاسم، الجنسية، المهارات، رقم الجواز، إلخ)..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500 bg-white text-black font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                dir="rtl"
              />
            </div>
            </div>

            {/* Filters Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">حالة السيرة الذاتية</label>
            <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-purple-500 focus:border-purple-500 bg-white text-black font-medium"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as CVStatus | 'ALL')}
            >
              <option value="ALL">جميع الحالات</option>
              <option value={CVStatus.NEW}>جديد</option>
              <option value={CVStatus.BOOKED}>محجوز</option>
              <option value={CVStatus.HIRED}>متعاقد</option>
              <option value={CVStatus.REJECTED}>مرفوض</option>
                  <option value={CVStatus.RETURNED}>معاد</option>
              <option value={CVStatus.ARCHIVED}>مؤرشف</option>
            </select>
              </div>

              {/* Priority Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الأولوية</label>
            <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-purple-500 focus:border-purple-500 bg-white text-black font-medium"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as Priority | 'ALL')}
            >
              <option value="ALL">جميع الأولويات</option>
              <option value={Priority.LOW}>منخفضة</option>
              <option value={Priority.MEDIUM}>متوسطة</option>
              <option value={Priority.HIGH}>عالية</option>
              <option value={Priority.URGENT}>عاجلة</option>
            </select>
              </div>

              {/* Nationality Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الجنسية</label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-purple-500 focus:border-purple-500 bg-white text-black font-medium"
                  value={nationalityFilter}
                  onChange={(e) => setNationalityFilter(e.target.value)}
                >
                  <option value="ALL">جميع الجنسيات</option>
                  <option value="ETHIOPIAN">إثيوبية</option>
                  <option value="FILIPINO">فلبينية</option>
                  <option value="INDIAN">هندية</option>
                  <option value="BANGLADESHI">بنغلاديشية</option>
                  <option value="KENYAN">كينية</option>
                  <option value="UGANDAN">أوغندية</option>
                  <option value="OTHER">أخرى</option>
                </select>
              </div>

              {/* Age Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الفئة العمرية</label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-purple-500 focus:border-purple-500 bg-white text-black font-medium"
                  value={ageFilter}
                  onChange={(e) => setAgeFilter(e.target.value)}
                >
                  <option value="ALL">جميع الأعمار</option>
                  <option value="18-25">18-25 سنة</option>
                  <option value="26-35">26-35 سنة</option>
                  <option value="36-45">36-45 سنة</option>
                  <option value="46+">46+ سنة</option>
                </select>
              </div>
            </div>

            {/* Advanced Filters Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              {/* Skill Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">المهارات المطلوبة</label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-purple-500 focus:border-purple-500 bg-white text-black font-medium"
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                >
                  <option value="ALL">جميع المهارات</option>
                  <option value="YES">التنظيف</option>
                  <option value="YES">الغسيل</option>
                  <option value="YES">الكوي</option>
                  <option value="YES">الطبخ العربي</option>
                  <option value="YES">عناية الأطفال</option>
                  <option value="YES">عناية الرضع</option>
                  <option value="WILLING">مستعدة للتعلم</option>
                </select>
              </div>

              {/* Marital Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الحالة الاجتماعية</label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-purple-500 focus:border-purple-500 bg-white text-black font-medium"
                  value={maritalStatusFilter}
                  onChange={(e) => setMaritalStatusFilter(e.target.value)}
                >
                  <option value="ALL">جميع الحالات</option>
                  <option value="SINGLE">أعزب</option>
                  <option value="MARRIED">متزوج</option>
                  <option value="DIVORCED">مطلق</option>
                  <option value="WIDOWED">أرمل</option>
                </select>
              </div>

              {/* Clear Filters Button */}
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSearchTerm('')
                    setStatusFilter('ALL')
                    setPriorityFilter('ALL')
                    setNationalityFilter('ALL')
                    setSkillFilter('ALL')
                    setMaritalStatusFilter('ALL')
                    setAgeFilter('ALL')
                  }}
                  className="w-full bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  مسح جميع الفلاتر
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="h-8 w-8 text-indigo-600" />
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">إجمالي السير الذاتية</dt>
                  <dd className="text-lg font-medium text-gray-900">{cvs.length}</dd>
                </dl>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <User className="h-8 w-8 text-blue-600" />
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">جديد</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {cvs.filter(cv => cv.status === CVStatus.NEW).length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div 
            className="bg-white rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => router.push('/dashboard/booked')}
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UserCheck className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">محجوز</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {cvs.filter(cv => cv.status === CVStatus.BOOKED).length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div 
            className="bg-white rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => router.push('/dashboard/hired')}
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UserCheck className="h-8 w-8 text-green-600" />
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">متعاقد</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {cvs.filter(cv => cv.status === CVStatus.HIRED).length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UserX className="h-8 w-8 text-orange-600" />
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">معاد</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {cvs.filter(cv => cv.status === CVStatus.RETURNED).length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* CV Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCvs.map((cv) => (
            <div key={cv.id} className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 transform">
              <div className="p-8">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-2 rounded-lg ml-3">
                        <User className="h-5 w-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                        {cv.fullName}
                      </h3>
                    </div>
                    {cv.position && (
                      <p className="text-sm text-gray-600 font-medium mr-12">{cv.position}</p>
                    )}
                  </div>
                  <div className="flex flex-col space-y-2">
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full shadow-sm ${getStatusColor(cv.status)}`}>
                      {getStatusText(cv.status)}
                    </span>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full shadow-sm ${getPriorityColor(cv.priority)}`}>
                      {getPriorityText(cv.priority)}
                    </span>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  {/* Reference Code */}
                  {cv.referenceCode && (
                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-3 border border-indigo-200/50">
                      <div className="flex items-center text-sm text-gray-700">
                        <FileText className="h-4 w-4 text-indigo-500 ml-2" />
                        <span className="font-semibold">كود: {cv.referenceCode}</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Contact Info */}
                  {(cv.email || cv.phone) && (
                    <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-3 border border-blue-200/50">
                      <div className="space-y-2">
                        {cv.email && (
                          <div className="flex items-center text-sm text-gray-700">
                            <Mail className="h-4 w-4 text-blue-500 ml-2" />
                            <span className="font-medium">{cv.email}</span>
                          </div>
                        )}
                        {cv.phone && (
                          <div className="flex items-center text-sm text-gray-700">
                            <Phone className="h-4 w-4 text-blue-500 ml-2" />
                            <span className="font-medium">{cv.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Personal Details */}
                  {(cv.nationality || cv.age || cv.maritalStatus || cv.religion) && (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-3 border border-green-200/50">
                      <div className="grid grid-cols-2 gap-2 text-xs text-gray-700">
                        {cv.nationality && (
                          <div className="flex items-center">
                            <div className="w-2 h-2 bg-green-500 rounded-full ml-2"></div>
                            <span className="font-semibold">الجنسية:</span>
                            <span className="mr-1">{cv.nationality}</span>
                          </div>
                        )}
                        {cv.age && (
                          <div className="flex items-center">
                            <div className="w-2 h-2 bg-green-500 rounded-full ml-2"></div>
                            <span className="font-semibold">العمر:</span>
                            <span className="mr-1">{cv.age} سنة</span>
                          </div>
                        )}
                        {cv.maritalStatus && (
                          <div className="flex items-center">
                            <div className="w-2 h-2 bg-green-500 rounded-full ml-2"></div>
                            <span className="font-semibold">الحالة:</span>
                            <span className="mr-1">{cv.maritalStatus === 'SINGLE' ? 'أعزب' : cv.maritalStatus === 'MARRIED' ? 'متزوج' : cv.maritalStatus}</span>
                          </div>
                        )}
                        {cv.religion && (
                          <div className="flex items-center">
                            <div className="w-2 h-2 bg-green-500 rounded-full ml-2"></div>
                            <span className="font-semibold">الديانة:</span>
                            <span className="mr-1">{cv.religion}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Skills Summary */}
                  <div className="flex flex-wrap gap-2">
                    {cv.cleaning === 'YES' && <span className="px-3 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 text-xs rounded-full font-semibold shadow-sm">تنظيف</span>}
                    {cv.washing === 'YES' && <span className="px-3 py-1 bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 text-xs rounded-full font-semibold shadow-sm">غسيل</span>}
                    {cv.ironing === 'YES' && <span className="px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 text-xs rounded-full font-semibold shadow-sm">كوي</span>}
                    {cv.arabicCooking === 'YES' && <span className="px-3 py-1 bg-gradient-to-r from-orange-100 to-red-100 text-orange-800 text-xs rounded-full font-semibold shadow-sm">طبخ عربي</span>}
                    {cv.childrenCare === 'YES' && <span className="px-3 py-1 bg-gradient-to-r from-pink-100 to-rose-100 text-pink-800 text-xs rounded-full font-semibold shadow-sm">عناية أطفال</span>}
                    {cv.babySitting === 'YES' && <span className="px-3 py-1 bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800 text-xs rounded-full font-semibold shadow-sm">عناية رضع</span>}
                  </div>
                  
                  {/* Employment Details */}
                  {(cv.monthlySalary || cv.contractPeriod) && (
                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-3 border border-yellow-200/50">
                      <div className="text-xs text-gray-700 space-y-1">
                        {cv.monthlySalary && (
                          <div className="flex items-center">
                            <div className="w-2 h-2 bg-yellow-500 rounded-full ml-2"></div>
                            <span className="font-semibold">الراتب:</span>
                            <span className="mr-1">{cv.monthlySalary}</span>
                          </div>
                        )}
                        {cv.contractPeriod && (
                          <div className="flex items-center">
                            <div className="w-2 h-2 bg-yellow-500 rounded-full ml-2"></div>
                            <span className="font-semibold">مدة العقد:</span>
                            <span className="mr-1">{cv.contractPeriod}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-gray-200/50">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => router.push(`/dashboard/cv/${cv.id}/alqaeid`)}
                      className="flex items-center px-3 py-2 text-xs bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5"
                      title="عرض بقالب CV"
                    >
                      <FileText className="h-4 w-4 ml-1" />
                      CV
                    </button>
                    <button
                      onClick={() => router.push(`/dashboard/cv/${cv.id}`)}
                      className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200"
                      title="عرض/تعديل"
                    >
                      <Edit className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(cv.id)}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                      title="حذف"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => window.open(`/api/cvs/${cv.id}/export-alqaeid`, '_blank')}
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                      title="تصدير PDF - قالب القعيد"
                    >
                      <Download className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="flex space-x-2">
                    {cv.status === CVStatus.NEW && (
                      <>
                        <button
                          onClick={() => handleStatusChange(cv.id, CVStatus.BOOKED)}
                          className="px-3 py-1 text-xs bg-gradient-to-r from-yellow-600 to-amber-600 text-white rounded-lg hover:from-yellow-700 hover:to-amber-700 shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5"
                        >
                          حجز
                        </button>
                        <button
                          onClick={() => handleStatusChange(cv.id, CVStatus.HIRED)}
                          className="px-3 py-1 text-xs bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5"
                        >
                          تعاقد
                        </button>
                        <button
                          onClick={() => handleStatusChange(cv.id, CVStatus.REJECTED)}
                          className="px-3 py-1 text-xs bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-lg hover:from-red-700 hover:to-pink-700 shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5"
                        >
                          رفض
                        </button>
                      </>
                    )}
                    {cv.status === CVStatus.BOOKED && (
                      <>
                      <button
                        onClick={() => handleStatusChange(cv.id, CVStatus.HIRED)}
                        className="px-3 py-1 text-xs bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5"
                      >
                        تعاقد
                        </button>
                        <button
                          onClick={() => handleStatusChange(cv.id, CVStatus.RETURNED)}
                          className="px-3 py-1 text-xs bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:from-orange-700 hover:to-red-700 shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5"
                        >
                          إعادة
                        </button>
                      </>
                    )}
                    {(cv.status === CVStatus.HIRED || cv.status === CVStatus.REJECTED) && (
                      <button
                        onClick={() => handleStatusChange(cv.id, CVStatus.RETURNED)}
                        className="px-3 py-1 text-xs bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:from-orange-700 hover:to-red-700 shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5"
                      >
                        إعادة
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-lg p-3 border border-gray-200/50">
                  <div className="text-xs text-gray-600 flex items-center">
                    <div className="w-2 h-2 bg-gray-500 rounded-full ml-2"></div>
                    <span className="font-semibold">تم الإنشاء بواسطة:</span>
                    <span className="mr-2">{cv.createdBy.name}</span>
                    <span className="mx-2">•</span>
                    <span>{new Date(cv.createdAt).toLocaleDateString('ar-SA')}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredCvs.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">لا توجد سير ذاتية</h3>
            <p className="mt-1 text-sm text-gray-500">ابدأ بإضافة سيرة ذاتية جديدة</p>
            <div className="mt-6">
              <button
                onClick={() => router.push('/dashboard/add-cv')}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4 ml-2" />
                إضافة سيرة ذاتية
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
