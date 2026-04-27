import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { sessionId, latitude, longitude, accuracy } = body;

    if (!sessionId || !latitude || !longitude) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Verify session exists and is active
    const session = await prisma.trackingSession.findUnique({
      where: { id: sessionId }
    });

    if (!session || !session.isActive) {
      return NextResponse.json({ error: 'Invalid or inactive session' }, { status: 400 });
    }

    // Add location point
    await prisma.locationHistory.create({
      data: {
        trackingSessionId: sessionId,
        latitude,
        longitude,
        accuracy: accuracy || null,
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Location update error:", error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
