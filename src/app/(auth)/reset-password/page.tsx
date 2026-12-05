'use client';

import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ApiError } from '@/lib/apiClient';
import { INVALID_RESET_TOKEN, resetPassword } from '@/lib/api/auth.api';

// Same rule as registration
const formSchema = z
  .object({
    password: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters.' })
      .max(72, { message: 'Password must be at most 72 characters.' }),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export default function ResetPasswordPage() {
  // useSearchParams needs a Suspense boundary to build
  return (
    <Suspense>
      <ResetPasswordCard />
    </Suspense>
  );
}

function ResetPasswordCard() {
  const token = useSearchParams().get('token');
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [linkInvalid, setLinkInvalid] = useState(!token);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  async function onSubmit({ password }: z.infer<typeof formSchema>) {
    if (!token) return;
    setIsLoading(true);
    try {
      await resetPassword(token, password);
      toast({
        title: 'Password updated',
        description: 'Please sign in with your new password.',
      });
      router.push('/login');
    } catch (error: any) {
      setIsLoading(false);
      if (error instanceof ApiError && error.code === INVALID_RESET_TOKEN) {
        setLinkInvalid(true);
        return;
      }
      toast({
        variant: 'destructive',
        title: 'Could not reset the password',
        description: error.message || 'Please try again.',
      });
    }
  }

  return (
    <Card className="p-2 sm:p-4">
      <CardHeader>
        <CardTitle className="text-2xl font-extrabold">
          Choose a new password
        </CardTitle>
        {!linkInvalid && (
          <CardDescription>
            Enter a new password for your account.
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        {linkInvalid ? (
          <p className="text-sm text-brand-coral" role="alert">
            This reset link is invalid or has expired. Links work once, for 30
            minutes.
          </p>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        autoComplete="new-password"
                        placeholder="••••••••"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm new password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        autoComplete="new-password"
                        placeholder="••••••••"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="animate-spin" />}
                Set New Password
              </Button>
            </form>
          </Form>
        )}
        <div className="mt-6 text-center text-sm">
          {linkInvalid ? (
            <Link href="/forgot-password" className="font-medium text-brand-orange transition hover:text-brand-yellow">
              Request a new link
            </Link>
          ) : (
            <Link href="/login" className="font-medium text-brand-orange transition hover:text-brand-yellow">
              Back to sign in
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
