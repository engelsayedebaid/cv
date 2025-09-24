import { db } from './db'
import { ActivityType } from '@prisma/client'

export interface ActivityLogData {
  userId: string
  cvId?: string
  action: ActivityType
  description: string
  metadata?: any
}

/**
 * Create an activity log entry
 */
export async function createActivityLog(data: ActivityLogData) {
  try {
    return await db.activityLog.create({
      data: {
        userId: data.userId,
        cvId: data.cvId,
        action: data.action,
        description: data.description,
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      },
    })
  } catch (error) {
    console.error('Error creating activity log:', error)
    throw error
  }
}

/**
 * Create CV-related activity logs
 */
export const CVActivityLogger = {
  created: async (userId: string, cvId: string, fullName: string, source = 'Manual') => {
    return createActivityLog({
      userId,
      cvId,
      action: ActivityType.CV_CREATED,
      description: `Created CV for ${fullName}`,
      metadata: { source }
    })
  },

  updated: async (userId: string, cvId: string, fullName: string, changes: string[]) => {
    return createActivityLog({
      userId,
      cvId,
      action: ActivityType.CV_UPDATED,
      description: `Updated CV for ${fullName}`,
      metadata: { changes }
    })
  },

  deleted: async (userId: string, cvId: string, fullName: string) => {
    return createActivityLog({
      userId,
      cvId,
      action: ActivityType.CV_DELETED,
      description: `Deleted CV for ${fullName}`,
      metadata: { cvId, fullName }
    })
  },

  statusChanged: async (userId: string, cvId: string, fullName: string, fromStatus: string, toStatus: string) => {
    return createActivityLog({
      userId,
      cvId,
      action: ActivityType.CV_STATUS_CHANGED,
      description: `Changed CV status for ${fullName} from ${fromStatus} to ${toStatus}`,
      metadata: { fromStatus, toStatus }
    })
  },

  exported: async (userId: string, cvId: string, fullName: string, format: string) => {
    return createActivityLog({
      userId,
      cvId,
      action: ActivityType.CV_EXPORTED,
      description: `Exported CV for ${fullName} as ${format}`,
      metadata: { format }
    })
  }
}

/**
 * Create user-related activity logs
 */
export const UserActivityLogger = {
  login: async (userId: string) => {
    return createActivityLog({
      userId,
      action: ActivityType.USER_LOGIN,
      description: 'User logged in',
      metadata: { timestamp: new Date().toISOString() }
    })
  },

  logout: async (userId: string) => {
    return createActivityLog({
      userId,
      action: ActivityType.USER_LOGOUT,
      description: 'User logged out',
      metadata: { timestamp: new Date().toISOString() }
    })
  }
}

/**
 * Create import-related activity logs
 */
export const ImportActivityLogger = {
  excelImport: async (userId: string, count: number, source: string) => {
    return createActivityLog({
      userId,
      action: ActivityType.EXCEL_IMPORT,
      description: `Imported ${count} CVs from ${source}`,
      metadata: { count, source }
    })
  }
}



