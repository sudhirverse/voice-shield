import prisma from '@/lib/prisma';
import { notFound } from 'next/navigation';

export default async function TrackPage({ params }: { params: { sessionId: string } }) {
  const session = await prisma.trackingSession.findUnique({
    where: { id: params.sessionId },
    include: {
      alert: {
        include: { user: true }
      },
      locations: {
        orderBy: { timestamp: 'desc' },
        take: 1
      }
    }
  });

  if (!session) return notFound();

  const lastLocation = session.locations[0];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex justify-center">
      <div className="w-full max-w-[480px] p-6 flex flex-col items-center pt-12">
        <div className="w-20 h-20 bg-red-600/20 rounded-full flex items-center justify-center mb-4 pulse-ring">
          <div className="w-12 h-12 bg-red-600 rounded-full shadow-[0_0_20px_rgba(220,38,38,0.6)]" />
        </div>
        
        <h1 className="text-2xl font-bold mb-2 text-center text-red-500">
          Emergency Tracking Active
        </h1>
        <p className="text-slate-400 mb-8 text-center">
          {session.alert.user?.name || 'A user'} has triggered an SOS alert.
        </p>

        <div className="bg-slate-900 w-full p-5 rounded-2xl border border-white/10 mb-6">
          <h2 className="text-slate-300 font-medium mb-3">Live Status</h2>
          <div className="flex justify-between items-center py-2 border-b border-white/5">
            <span className="text-slate-500">Tracking Status</span>
            <span className="text-emerald-400 font-medium">
              {session.isActive ? 'Live Update Active' : 'Session Ended'}
            </span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-slate-500">Triggered At</span>
            <span className="text-slate-300">{new Date(session.createdAt).toLocaleTimeString()}</span>
          </div>
        </div>

        {lastLocation ? (
          <div className="w-full bg-slate-900 p-5 rounded-2xl border border-white/10">
             <h2 className="text-slate-300 font-medium mb-3">Last Known Location</h2>
             <p className="text-slate-400 text-sm mb-4">
               Updated: {new Date(lastLocation.timestamp).toLocaleTimeString()}
             </p>
             <a 
               href={`https://maps.google.com/?q=${lastLocation.latitude},${lastLocation.longitude}`}
               target="_blank"
               rel="noopener noreferrer"
               className="w-full py-3 bg-blue-600 text-white rounded-xl flex justify-center items-center font-medium hover:bg-blue-500 transition"
             >
               Open in Google Maps
             </a>
          </div>
        ) : (
          <p className="text-slate-500 italic mt-8">Waiting for location ping...</p>
        )}
      </div>
    </div>
  );
}
