import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { AuthService } from '@/lib/auth'
import { Role } from '@prisma/client'

export async function POST(request: NextRequest) {
  try {
    // Check if admin already exists
    const existingAdmin = await db.user.findFirst({
      where: { role: Role.ADMIN }
    })

    if (existingAdmin) {
      return NextResponse.json({ 
        message: 'Database already seeded',
        users: [
          { email: 'admin@cvmanagement.com', role: 'ADMIN' },
          { email: 'subadmin@cvmanagement.com', role: 'SUB_ADMIN' },
          { email: 'user@cvmanagement.com', role: 'USER' }
        ],
        credentials: [
          'Admin: admin@cvmanagement.com / admin123',
          'Sub-Admin: subadmin@cvmanagement.com / subadmin123',
          'User: user@cvmanagement.com / user123',
        ]
      })
    }

    // Create default admin user
    const adminUser = await AuthService.register(
      'admin@cvmanagement.com',
      'admin123',
      'المدير العام',
      Role.ADMIN
    )

    // Create a sub-admin user
    const subAdminUser = await AuthService.register(
      'subadmin@cvmanagement.com',
      'subadmin123',
      'مدير فرعي',
      Role.SUB_ADMIN
    )

    // Create a regular user
    const regularUser = await AuthService.register(
      'user@cvmanagement.com',
      'user123',
      'مستخدم عادي',
      Role.USER
    )

    return NextResponse.json({
      message: 'Database seeded successfully',
      users: [
        { email: adminUser.email, role: adminUser.role },
        { email: subAdminUser.email, role: subAdminUser.role },
        { email: regularUser.email, role: regularUser.role },
      ],
      credentials: [
        'Admin: admin@cvmanagement.com / admin123',
        'Sub-Admin: subadmin@cvmanagement.com / subadmin123',
        'User: user@cvmanagement.com / user123',
      ]
    })
  } catch (error) {
    console.error('Error seeding database:', error)
    return NextResponse.json(
      { error: 'Failed to seed database', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
