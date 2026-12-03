'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { getInterests, getMyInterests, saveMyInterests } from '@/lib/api/core.api';
import type { Interest } from '@/lib/types';

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : 'Please try again.';

export default function InterestsPage() {
  const { toast } = useToast();
  const [interests, setInterests] = useState<Interest[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    // A late response from an abandoned load must not overwrite the user's selection
    let abandoned = false;
    Promise.all([getInterests(), getMyInterests()])
      .then(([all, mine]) => {
        if (abandoned) return;
        setInterests(all);
        setSelected(mine.map(({ id }) => id));
      })
      .catch((error) => {
        if (!abandoned) setLoadError(messageOf(error));
      });
    return () => {
      abandoned = true;
    };
  }, []);

  const toggle = (id: string) =>
    setSelected((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]
    );

  const save = async () => {
    setIsSaving(true);
    try {
      await saveMyInterests(selected);
      toast({ title: 'Interests saved' });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Could not save interests',
        description: messageOf(error),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container flex flex-col items-center py-10">
      <Card className="w-full max-w-lg shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Your interests</CardTitle>
          <CardDescription>
            People who share your interests are matched with you first.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {loadError && <p className="text-sm text-destructive">{loadError}</p>}
          {!interests && !loadError && (
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          )}
          {interests && (
            <>
              <div className="flex flex-wrap gap-2">
                {interests.map(({ id, name }) => (
                  <Button
                    key={id}
                    size="sm"
                    variant={selected.includes(id) ? 'default' : 'outline'}
                    aria-pressed={selected.includes(id)}
                    className="rounded-full"
                    onClick={() => toggle(id)}
                  >
                    {name}
                  </Button>
                ))}
              </div>
              <Button onClick={save} disabled={isSaving} className="w-full">
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
