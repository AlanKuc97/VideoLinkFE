'use client';

import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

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
import { requestPasswordReset } from '@/lib/api/auth.api';

const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
});

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit({ email }: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      await requestPasswordReset(email);
      setSentTo(email);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Could not send the link',
        description: error.message || 'Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="p-2 sm:p-4">
      <CardHeader>
        <CardTitle className="text-2xl font-extrabold">
          Forgot your password?
        </CardTitle>
        <CardDescription>
          {sentTo
            ? 'Check your inbox.'
            : "Enter your email and we'll send you a link to choose a new one."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {sentTo ? (
          <p className="text-sm text-brand-lavender" role="status">
            If an account exists for <strong className="text-white">{sentTo}</strong>, we&apos;ve sent
            a link to reset its password. The link works for 30 minutes.
          </p>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input type="email" autoComplete="email" placeholder="you@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="animate-spin" />}
                Send Reset Link
              </Button>
            </form>
          </Form>
        )}
        <div className="mt-6 text-center text-sm">
          <Link href="/login" className="font-medium text-brand-orange transition hover:text-brand-yellow">
            Back to sign in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
