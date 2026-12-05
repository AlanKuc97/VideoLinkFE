'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { CameraCheckCard } from '@/components/CameraCheckCard';
import { InterestsCard } from '@/components/InterestsCard';
import { RadiusCard } from '@/components/RadiusCard';
import { SearchError, Searching } from '@/components/SearchStatus';
import { useCall } from '@/context/CallContext';
import { useToast } from '@/hooks/use-toast';
import { useMyInterests } from '@/hooks/useMyInterests';

export default function HomePage() {
  const call = useCall();
  const { status, error, radiusKm, setRadiusKm, findPartner, leave } = call;
  const interests = useMyInterests();
  const { toast } = useToast();
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (status === 'connecting' || status === 'in-call' || status === 'partner-left') {
      router.push('/chat');
    }
  }, [status, router]);

  // Matching reads the saved interests, so they are saved before the search starts
  const find = async () => {
    setIsSaving(true);
    try {
      await interests.saveIfChanged();
    } catch (saveError) {
      toast({
        variant: 'destructive',
        title: 'Could not save interests',
        description: saveError instanceof Error ? saveError.message : 'Please try again.',
      });
      return;
    } finally {
      setIsSaving(false);
    }
    findPartner();
  };

  if (status === 'preparing' || status === 'searching') {
    return (
      <Searching
        preparing={status === 'preparing'}
        radiusKm={radiusKm}
        interestNames={interests.selectedNames}
        onCancel={leave}
      />
    );
  }
  if (status === 'error') return <SearchError error={error} onBack={leave} />;
  if (status !== 'idle') {
    // On the way to the chat page
    return <Loader2 className="mx-auto h-12 w-12 animate-spin text-brand-pink" />;
  }

  return (
    <div className="animate-fade-slide-up">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Match Preferences
        </h1>
        <p className="mt-1 text-sm text-brand-lavender">
          Set your distance radius and pick interests to find your next video chat.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <RadiusCard radiusKm={radiusKm} onChange={setRadiusKm} />
          <InterestsCard
            interests={interests.interests}
            selected={interests.selected}
            loadError={interests.loadError}
            onToggle={interests.toggle}
            onRetry={interests.retry}
          />
        </div>
        <div className="lg:col-span-5">
          <CameraCheckCard
            stream={call.localStream}
            status={call.cameraStatus}
            error={call.cameraError}
            micOff={call.micOff}
            cameraOff={call.cameraOff}
            onToggleMic={call.toggleMic}
            onToggleCamera={call.toggleCamera}
            onRetry={call.retryCamera}
            onFind={find}
            isSaving={isSaving}
          />
        </div>
      </div>
    </div>
  );
}
