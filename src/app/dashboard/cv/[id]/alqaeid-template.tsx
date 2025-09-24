import React from 'react'

interface CV {
  id: string
  fullName: string
  fullNameArabic?: string
  email?: string
  phone?: string
  referenceCode?: string
  monthlySalary?: string
  contractPeriod?: string
  position?: string
  passportNumber?: string
  passportIssueDate?: string
  passportExpiryDate?: string
  passportIssuePlace?: string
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
  englishLevel?: string
  arabicLevel?: string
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
  previousEmployment?: string
  profileImage?: string
}

interface AlqaeidTemplateProps {
  cv: CV
}

const AlqaeidTemplate: React.FC<AlqaeidTemplateProps> = ({ cv }) => {
  const getSkillText = (skill?: string) => {
    switch (skill) {
      case 'YES': return 'نعم'
      case 'NO': return 'لا'
      case 'WILLING': return 'مستعدة للتعلم'
      default: return 'لا'
    }
  }

  const getMaritalStatusText = (status?: string) => {
    switch (status) {
      case 'SINGLE': return 'أعزب'
      case 'MARRIED': return 'متزوج'
      case 'DIVORCED': return 'مطلق'
      case 'WIDOWED': return 'أرمل'
      default: return 'أعزب'
    }
  }

  const parseEmploymentHistory = (employment?: string) => {
    try {
      return employment ? JSON.parse(employment) : []
    } catch {
      return []
    }
  }

  const employmentHistory = parseEmploymentHistory(cv.previousEmployment)

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 shadow-lg" style={{ fontFamily: 'Arial, sans-serif' }}>
      {/* Header */}
      <div className="text-center border-b-2 border-gray-300 pb-6 mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">CV</h1>
        <p className="text-lg text-gray-600">Professional CV Template</p>
        {cv.referenceCode && (
          <p className="text-sm text-gray-500 mt-2">Reference Code: {cv.referenceCode}</p>
        )}
      </div>

      {/* Profile Image - First Priority */}
      {cv.profileImage && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">
            Profile Photo / الصورة الشخصية
          </h2>
          <div className="flex justify-center">
            <img 
              src={cv.profileImage} 
              alt="Profile" 
              className="w-80 h-96 object-cover border-2 border-gray-400 rounded-lg shadow-md"
            />
          </div>
        </div>
      )}

      {/* Personal Information */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">
          Personal Information / المعلومات الشخصية
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Name:</span>
              <span className="text-gray-900">{cv.fullName || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Email:</span>
              <span className="text-gray-900">{cv.email || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Phone:</span>
              <span className="text-gray-900">{cv.phone || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Age:</span>
              <span className="text-gray-900">{cv.age || 'N/A'} years</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Nationality:</span>
              <span className="text-gray-900">{cv.nationality || 'N/A'}</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Religion:</span>
              <span className="text-gray-900">{cv.religion || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Birth Date:</span>
              <span className="text-gray-900">{cv.dateOfBirth || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Birth Place:</span>
              <span className="text-gray-900">{cv.placeOfBirth || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Marital Status:</span>
              <span className="text-gray-900">{getMaritalStatusText(cv.maritalStatus)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Children:</span>
              <span className="text-gray-900">{cv.numberOfChildren || 0}</span>
            </div>
          </div>
        </div>

        {/* Physical Information */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="text-center border border-gray-300 rounded p-3">
            <div className="font-semibold text-gray-700">Weight</div>
            <div className="text-lg font-bold text-gray-900">{cv.weight || 'N/A'}</div>
          </div>
          <div className="text-center border border-gray-300 rounded p-3">
            <div className="font-semibold text-gray-700">Height</div>
            <div className="text-lg font-bold text-gray-900">{cv.height || 'N/A'}</div>
          </div>
          <div className="text-center border border-gray-300 rounded p-3">
            <div className="font-semibold text-gray-700">Complexion</div>
            <div className="text-lg font-bold text-gray-900">{cv.complexion || 'N/A'}</div>
          </div>
        </div>
      </div>

      {/* Employment Details */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">
          Employment Details / تفاصيل العمل
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Monthly Salary:</span>
              <span className="text-gray-900 font-bold">{cv.monthlySalary || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Contract Period:</span>
              <span className="text-gray-900 font-bold">{cv.contractPeriod || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Position:</span>
              <span className="text-gray-900">{cv.position || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Passport Information */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">
          Passport Details / بيانات جواز السفر
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Passport Number:</span>
              <span className="text-gray-900">{cv.passportNumber || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Issue Date:</span>
              <span className="text-gray-900">{cv.passportIssueDate || 'N/A'}</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Expiry Date:</span>
              <span className="text-gray-900">{cv.passportExpiryDate || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Issue Place:</span>
              <span className="text-gray-900">{cv.passportIssuePlace || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Languages */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">
          Languages / اللغات
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">English:</span>
              <span className="text-gray-900">{getSkillText(cv.englishLevel)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Arabic:</span>
              <span className="text-gray-900">{getSkillText(cv.arabicLevel)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">
          Skills & Experiences / المهارات والخبرات
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Cleaning / التنظيف:</span>
              <span className="text-gray-900">{getSkillText(cv.cleaning)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Washing / الغسيل:</span>
              <span className="text-gray-900">{getSkillText(cv.washing)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Ironing / الكوي:</span>
              <span className="text-gray-900">{getSkillText(cv.ironing)}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Arabic Cooking / الطبخ العربي:</span>
              <span className="text-gray-900">{getSkillText(cv.arabicCooking)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Children Care / عناية الأطفال:</span>
              <span className="text-gray-900">{getSkillText(cv.childrenCare)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-gray-700">Baby Sitting / عناية الرضع:</span>
              <span className="text-gray-900">{getSkillText(cv.babySitting)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Previous Employment */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">
          Previous Employment Abroad / الخبرة خارج البلاد
        </h2>
        
        {employmentHistory.length > 0 ? (
          <div className="space-y-4">
            {employmentHistory.map((job: any, index: number) => (
              <div key={index} className="border border-gray-300 rounded p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <div className="font-semibold text-gray-700">Period</div>
                    <div className="text-gray-900">{job.period || 'N/A'}</div>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-700">Country</div>
                    <div className="text-gray-900">{job.country || 'N/A'}</div>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-700">Position</div>
                    <div className="text-gray-900">{job.position || 'N/A'}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p className="text-lg">No previous employment abroad recorded</p>
            <p className="text-sm">لم يتم تسجيل خبرة سابقة في الخارج</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-center border-t border-gray-300 pt-6 mt-8">
        <p className="text-sm text-gray-500">
          Generated on {new Date().toLocaleDateString()} | Reference: {cv.referenceCode || 'N/A'}
        </p>
      </div>
    </div>
  )
}

export default AlqaeidTemplate