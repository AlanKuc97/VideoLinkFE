'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2, Compass, MapPinOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getPartner, searchUsers } from '@/lib/api/core.api';
import type { Partner, CreateSearchUserResponse } from '@/lib/types';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';

type SearchState = 'idle' | 'locating' | 'searching' | 'error';

export default function HomePage() {
  const [searchState, setSearchState] = useState<SearchState>('idle');
  const [searchUserId, setSearchUserId] = useState<string | null>(null);
  const [mySignalId, setMySignalId] = useState<string | null>(null);
  const [radiusKm, setRadiusKm] = useState([10]);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;

    if (searchState === 'searching' && searchUserId && mySignalId) {
      intervalId = setInterval(async () => {
        try {
          const partner: Partner | null = await getPartner(searchUserId);
          if (partner && partner.signal_id) {
            if (intervalId) clearInterval(intervalId);
            setSearchState('idle');
            setSearchUserId(null);

            toast({
              title: 'Partner Found!',
              description: `Connecting with ${partner.name}.`,
            });

            router.push(
              `/chat/${partner.signal_id}?initiator=true&mySignalId=${mySignalId}`
            );
          }
        } catch (error) {
          console.log('No partner found yet...');
        }
      }, 3000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [searchState, searchUserId, mySignalId, router, toast]);

  const handleFindPartner = () => {
    setSearchState('locating');
    setErrorDetails(null);

    const options = {
      enableHighAccuracy: true,
      timeout: 10000, // Increased timeout
      maximumAge: 0,
    };

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          setSearchState('searching');
          const { latitude, longitude } = position.coords;

          const res: CreateSearchUserResponse | null = await searchUsers({
            latitude,
            longitude,
            radius_km: radiusKm[0],
          });

          if (res && res.id && res.signal_id) {
            setSearchUserId(res.id);
            setMySignalId(res.signal_id);
          } else {
            throw new Error('Server did not provide a search ID or signal ID.');
          }
        } catch (error: any) {
          const errorMessage =
            error.message || 'The server could not start your search.';
          setErrorDetails(errorMessage);
          toast({
            variant: 'destructive',
            title: 'Search Failed',
            description: errorMessage,
          });
          setSearchState('error');
        }
      },
      (error) => {
        let title = 'Location Error';
        let description = 'An unknown location error occurred.';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            title = 'Location Access Denied';
            description =
              "To find a partner, this app needs your location. Please go to your browser's settings and allow location access for this site.";
            break;
          case error.POSITION_UNAVAILABLE:
            title = 'Location Unavailable';
            description =
              'We were unable to determine your location. Please ensure you have a stable network connection and try again.';
            break;
          case error.TIMEOUT:
            title = 'Location Request Timed Out';
            description =
              'The request for your location took too long. Please try again.';
            break;
        }
        setErrorDetails(description);
        toast({
          variant: 'destructive',
          title: title,
          description: description,
        });
        setSearchState('error');
      },
      options
    );
  };

  const renderContent = () => {
    switch (searchState) {
      case 'locating':
        return (
          <>
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-lg">Getting your location...</p>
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
          </>
        );
      case 'error':
        return (
          <>
            <MapPinOff className="h-12 w-12 text-destructive" />
            <p className="mt-4 text-lg font-semibold">Location Error</p>
            <p className="mt-2 max-w-sm text-center text-sm text-muted-foreground">
              {errorDetails}
            </p>
            <Button
              onClick={() => {
                setSearchState('idle');
                setErrorDetails(null);
              }}
              className="mt-6"
            >
              Try Again
            </Button>
          </>
        );
      case 'idle':
      default:
        return (
          <div className="w-full space-y-6">
            <div className="space-y-4">
              <Label htmlFor="radius-slider">
                Search Radius: {radiusKm[0]} km
              </Label>
              <Slider
                id="radius-slider"
                min={1}
                max={100}
                step={1}
                value={radiusKm}
                onValueChange={setRadiusKm}
                className="w-full"
              />
            </div>
            <Button size="lg" onClick={handleFindPartner} className="w-full">
              Find a Partner
            </Button>
          </div>
        );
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
            Adjust your search radius and click below to find a random partner
            to video chat with.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center p-8 min-h-[200px]">
          {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
}
