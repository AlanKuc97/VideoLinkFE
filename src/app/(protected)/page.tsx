'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Compass, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useCall } from '@/context/CallContext';

export default function HomePage() {
  const { status, error, radiusKm, setRadiusKm, findPartner, leave } = useCall();
  const router = useRouter();

  useEffect(() => {
    if (status === 'connecting' || status === 'in-call' || status === 'partner-left') {
      router.push('/chat');
    }
  }, [status, router]);

  const renderContent = () => {
    switch (status) {
      case 'preparing':
        return (
          <>
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-lg">Getting your camera and location...</p>
            <Button variant="outline" onClick={leave} className="mt-6">
              Cancel
            </Button>
          </>
        );
      case 'searching':
        return (
          <>
            <div className="relative">
              <Compass className="h-16 w-16 text-primary" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-20 w-20 animate-ping rounded-full bg-accent/50"></div>
              </div>
            </div>
            <p className="mt-4 text-lg">Searching for a partner...</p>
            <p className="text-muted-foreground">This may take a moment.</p>
            <Button variant="outline" onClick={leave} className="relative mt-6">
              Cancel
            </Button>
          </>
        );
      case 'error':
        return (
          <>
            <AlertTriangle className="h-12 w-12 text-destructive" />
            <p className="mt-4 text-lg font-semibold">Something went wrong</p>
            <p className="mt-2 max-w-sm text-center text-sm text-muted-foreground">
              {error}
            </p>
            <Button onClick={leave} className="mt-6">
              Try Again
            </Button>
          </>
        );
      case 'idle':
        return (
          <div className="w-full space-y-6">
            <div className="space-y-4">
              <Label htmlFor="radius-slider">Search Radius: {radiusKm} km</Label>
              <Slider
                id="radius-slider"
                min={1}
                max={100}
                step={1}
                value={[radiusKm]}
                onValueChange={([value]) => setRadiusKm(value)}
                className="w-full"
              />
            </div>
            <Button size="lg" onClick={findPartner} className="w-full">
              Find a Partner
            </Button>
          </div>
        );
      default: // on the way to the chat page
        return <Loader2 className="h-12 w-12 animate-spin text-primary" />;
    }
  };

  return (
    <div className="container flex flex-1 flex-col items-center justify-center py-10">
      <Card className="w-full max-w-lg text-center shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">
            Ready to Connect?
          </CardTitle>
          <CardDescription>
            Adjust your search radius and click below to find a partner to video
            chat with. People who share your interests come first.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center p-8 min-h-[200px]">
          {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
}
