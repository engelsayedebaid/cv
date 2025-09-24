import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ActivityType } from '@prisma/client'
import { validateAuthFromRequest } from '@/lib/middleware-auth'
import { CVActivityLogger } from '@/lib/activity-logger'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await validateAuthFromRequest(request)
    if (!authResult.success) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const { user } = authResult

    const cv = await db.cV.findUnique({
      where: { id: params.id },
      include: {
        createdBy: {
          select: {
            name: true,
            email: true,
          },
        },
        updatedBy: {
          select: {
            name: true,
            email: true,
          },
        },
        versions: {
          orderBy: {
            version: 'desc',
          },
          take: 5,
        },
      },
    })

    if (!cv) {
      return NextResponse.json(
        { error: 'CV not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ cv })
  } catch (error) {
    console.error('Error fetching CV:', error)
    return NextResponse.json(
      { error: 'Failed to fetch CV' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await validateAuthFromRequest(request)
    if (!authResult.success) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const { user } = authResult

    const body = await request.json()
    const {
      fullName,
      email,
      phone,
      position,
      experience,
      education,
      skills,
      summary,
      content,
      status,
      priority,
      notes,
    } = body

    // Get current CV for version history
    const currentCV = await db.cV.findUnique({
      where: { id: params.id },
    })

    if (!currentCV) {
      return NextResponse.json(
        { error: 'CV not found' },
        { status: 404 }
      )
    }

    // Create version history if content changed
    if (content && content !== currentCV.content) {
      const latestVersion = await db.cVVersion.findFirst({
        where: { cvId: params.id },
        orderBy: { version: 'desc' },
      })

      const nextVersion = (latestVersion?.version || 0) + 1

      await db.cVVersion.create({
        data: {
          cvId: params.id,
          content: currentCV.content || '',
          version: nextVersion,
          createdBy: user.id,
        },
      })
    }

    const updatedCV = await db.cV.update({
      where: { id: params.id },
      data: {
        ...(fullName && { fullName }),
        ...(email !== undefined && { email }),
        ...(phone !== undefined && { phone }),
        ...(position !== undefined && { position }),
        ...(experience !== undefined && { experience }),
        ...(education !== undefined && { education }),
        ...(skills !== undefined && { skills }),
        ...(summary !== undefined && { summary }),
        ...(content !== undefined && { content }),
        ...(status && { status }),
        ...(priority && { priority }),
        ...(notes !== undefined && { notes }),
        updatedById: user.id,
      },
      include: {
        createdBy: {
          select: {
            name: true,
            email: true,
          },
        },
        updatedBy: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    })

    // Log activity
    const changes = Object.keys(body).filter(key => body[key] !== undefined)
    
    if (status && status !== currentCV.status) {
      await CVActivityLogger.statusChanged(user.id, params.id, updatedCV.fullName, currentCV.status, status)
    } else {
      await CVActivityLogger.updated(user.id, params.id, updatedCV.fullName, changes)
    }

    return NextResponse.json({ cv: updatedCV })
  } catch (error) {
    console.error('Error updating CV:', error)
    return NextResponse.json(
      { error: 'Failed to update CV' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await validateAuthFromRequest(request)
    if (!authResult.success) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const { user } = authResult

    // Check if user has permission to delete
    if (user.role !== 'ADMIN' && user.role !== 'SUB_ADMIN') {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    const cv = await db.cV.findUnique({
      where: { id: params.id },
    })

    if (!cv) {
      return NextResponse.json(
        { error: 'CV not found' },
        { status: 404 }
      )
    }

    // Delete CV and related data (cascade will handle versions and activities)
    await db.cV.delete({
      where: { id: params.id },
    })

    // Log activity
    await CVActivityLogger.deleted(user.id, params.id, cv.fullName)

    return NextResponse.json({ message: 'CV deleted successfully' })
  } catch (error) {
    console.error('Error deleting CV:', error)
    return NextResponse.json(
      { error: 'Failed to delete CV' },
      { status: 500 }
    )
  }
}
