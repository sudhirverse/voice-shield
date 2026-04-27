import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import twilio from 'twilio';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { triggerType, latitude, longitude } = body;

    // In a real app, you'd get the authenticated user's ID
    // For demo purposes, we will just create/find a dummy user
    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({ data: { name: 'Demo User', phone: '+1234567890' }});
    }

    // 1. Create Alert in DB
    const alert = await prisma.alert.create({
      data: {
        userId: user.id,
        triggerType: triggerType || 'UNKNOWN',
        status: 'ACTIVE',
      }
    });

    // 2. Create Tracking Session
    const session = await prisma.trackingSession.create({
      data: {
        alertId: alert.id,
        isActive: true,
      }
    });

    // 3. Log initial location if provided
    if (latitude && longitude) {
      await prisma.locationHistory.create({
        data: {
          trackingSessionId: session.id,
          latitude,
          longitude,
        }
      });
    }

    // 4. Send SMS via Twilio (Optional / mocked based on env vars)
    const twilioSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioFrom = process.env.TWILIO_PHONE_NUMBER;

    if (twilioSid && twilioToken && twilioFrom) {
      try {
        const client = twilio(twilioSid, twilioToken);
        const trackingLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/track/${session.id}`;
        
        await client.messages.create({
          body: `EMERGENCY ALERT from Demo User. Live Tracking: ${trackingLink}`,
          from: twilioFrom,
          to: '+1234567890', // In real app, fetch from User Contacts
        });
        console.log("SMS sent successfully");
      } catch (smsError) {
        console.error("Twilio SMS failed:", smsError);
      }
    } else {
      console.log("Twilio credentials not found, skipping SMS. Tracking Session ID:", session.id);
    }

    return NextResponse.json({ success: true, alertId: alert.id, sessionId: session.id });
  } catch (error) {
    console.error("Alert trigger error:", error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
