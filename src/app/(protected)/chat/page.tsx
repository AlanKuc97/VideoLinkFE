'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { VideoControls } from '@/components/VideoControls';
import { VideoPlayer } from '@/components/VideoPlayer';
import { useCall } from '@/context/CallContext';

export default function ChatPage() {
  const { status, match, localStream, remoteStream, findPartner, leave } =
    useCall();
  const router = useRouter();
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  // Everything but the call itself is shown on the home page
  const hasCall =
    status === 'connecting' || status === 'in-call' || status === 'partner-left';
  useEffect(() => {
    if (!hasCall) router.replace('/');
  }, [hasCall, router]);

  const toggleMute = () => {
    localStream?.getAudioTracks().forEach((track) => (track.enabled = isMuted));
    setIsMuted(!isMuted);
  };

  const toggleVideo = () => {
    localStream?.getVideoTracks().forEach((track) => (track.enabled = isVideoOff));
    setIsVideoOff(!isVideoOff);
  };

  if (!hasCall) return null;

  if (status === 'partner-left') {
    return (
      <div className="container flex h-[calc(100vh-4rem)] items-center justify-center p-4">
        <Card className="w-full max-w-md text-center shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">
              {match?.partner.name ?? 'Your partner'} left
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center gap-4">
            <Button onClick={findPartner}>Find next</Button>
            <Button variant="outline" onClick={leave}>
              Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 h-[calc(100vh-4rem)] flex flex-col">
      {match && (
        <p className="pb-2 text-center">
          <span className="font-semibold">{match.partner.name}</span>
          {match.shared_interest_count > 0 && (
            <span className="text-muted-foreground">
              {' '}
              · shared interests: {match.shared_interest_count}
            </span>
          )}
        </p>
      )}
      <div className="flex-1 relative w-full min-h-0">
        <VideoPlayer
          stream={remoteStream}
          isMuted={false}
          isPlaceholder={!remoteStream}
        />
        <div className="absolute bottom-4 right-4 z-10 w-1/4 max-w-xs">
          <VideoPlayer stream={localStream} isMuted={true} />
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
          <VideoControls
            isMuted={isMuted}
            isVideoOff={isVideoOff}
            onToggleMute={toggleMute}
            onToggleVideo={toggleVideo}
            onDisconnect={leave}
          />
        </div>
      </div>
    </div>
  );
}
