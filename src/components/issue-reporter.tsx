'use client';

import { useState, useRef, useTransition, useEffect } from 'react';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Camera, MapPin, LoaderCircle, AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { analyzeCivicIssue } from '@/ai/flows/analyze-civic-issue-from-image';
import { submitIssue } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Form, FormField, FormItem, FormControl, FormMessage, FormLabel } from '@/components/ui/form';

const formSchema = z.object({
  description: z.string().min(10, { message: 'Please provide a more detailed description.' }),
  image: z.any().refine((file) => file instanceof File, 'Image is required.'),
  latitude: z.number(),
  longitude: z.number(),
});

type FormValues = z.infer<typeof formSchema>;

const fileToDataUri = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export default function IssueReporter() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [isLocationLoading, setIsLocationLoading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: '',
      latitude: 0,
      longitude: 0,
    },
  });

  const resetState = () => {
    form.reset();
    setPreviewUrl(null);
    setLocation(null);
    setLocationError(null);
    setAiError(null);
    setIsAiProcessing(false);
    setIsLocationLoading(false);
    if(fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    resetState();
    
    // Set preview and form value
    setPreviewUrl(URL.createObjectURL(file));
    form.setValue('image', file);

    // --- Start AI processing ---
    setIsAiProcessing(true);
    setAiError(null);
    (async () => {
      try {
        const aiResult = await analyzeCivicIssue({ photoDataUri: await fileToDataUri(file) });
        form.setValue('description', aiResult.issueDescription, { shouldValidate: true });
      } catch (e: any) {
        const msg = e.message || 'An unexpected error occurred during analysis.';
        setAiError(msg);
        toast({ variant: 'destructive', title: 'Analysis Error', description: msg });
      } finally {
        setIsAiProcessing(false);
      }
    })();


    // --- Start location fetching ---
    setIsLocationLoading(true);
    setLocationError(null);
    if (!navigator.geolocation) {
        const msg = 'Geolocation is not supported.';
        setLocationError(msg);
        toast({ variant: 'destructive', title: 'Location Error', description: msg });
        setIsLocationLoading(false);
    } else {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const loc = { lat: position.coords.latitude, lng: position.coords.longitude };
                setLocation(loc);
                form.setValue('latitude', loc.lat);
                form.setValue('longitude', loc.lng);
                setIsLocationLoading(false);
            },
            () => {
                const msg = 'Could not get location. Please enable location services.';
                setLocationError(msg);
                toast({ variant: 'destructive', title: 'Location Error', description: msg });
                setIsLocationLoading(false);
            },
            { timeout: 10000 } // Add a timeout for safety
        );
    }
  };
  
  const isProcessing = isAiProcessing || isLocationLoading;

  const onSubmit = (values: FormValues) => {
    if (!location) {
      toast({ variant: 'destructive', title: 'Location Missing', description: 'Please wait for location to be captured or enable it if disabled.' });
      return;
    }
      
    startTransition(async () => {
      const formData = new FormData();
      formData.append('image', values.image);
      formData.append('description', values.description);
      formData.append('latitude', String(values.latitude));
      formData.append('longitude', String(values.longitude));

      const result = await submitIssue(formData);

      if (result?.error) {
        toast({ variant: 'destructive', title: 'Submission Failed', description: result.error });
      } else {
        toast({ title: 'Success!', description: 'Your report has been submitted. Thank you!', className: 'bg-green-500 text-white' });
        resetState();
      }
    });
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-headline">Report a New Issue</CardTitle>
        <CardDescription>Upload a photo, and we'll analyze it and get your location automatically.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div
              className="relative border-2 border-dashed border-muted-foreground/50 rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileChange}
                disabled={isProcessing || isPending}
              />
              {isProcessing && (
                <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center z-10">
                  <LoaderCircle className="animate-spin h-10 w-10 text-primary mb-2" />
                  <p className="text-muted-foreground">
                    {isAiProcessing && isLocationLoading ? 'Analyzing & getting location...' : isAiProcessing ? 'Analyzing image...' : 'Getting location...'}
                  </p>
                </div>
              )}
              {previewUrl ? (
                <Image
                  src={previewUrl}
                  alt="Issue preview"
                  width={400}
                  height={400}
                  className="w-full h-auto max-h-80 object-contain rounded-md"
                  data-ai-hint="civic issue"
                />
              ) : (
                <div className="space-y-2">
                  <Camera className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="font-semibold">Click to upload a photo</p>
                  <p className="text-sm text-muted-foreground">We'll handle the rest.</p>
                </div>
              )}
            </div>

            {aiError && (
                <div className="text-destructive text-sm flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    <span>AI Error: {aiError}</span>
                </div>
            )}

            {locationError && !isLocationLoading && (
                <div className="text-destructive text-sm flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    <span>Location Error: {locationError}</span>
                </div>
            )}

            {location && (
                <div className="text-green-600 text-sm flex items-center gap-2 p-2 bg-green-50 rounded-md dark:bg-green-900/20 dark:text-green-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Location captured: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}</span>
                </div>
            )}
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Problem Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={isAiProcessing ? "AI is generating description..." : "AI-generated description will appear here..."}
                      rows={4}
                      {...field}
                      disabled={!previewUrl || isPending || isAiProcessing}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField name="latitude" control={form.control} render={({ field }) => <Input type="hidden" {...field} />} />
            <FormField name="longitude" control={form.control} render={({ field }) => <Input type="hidden" {...field} />} />
            <FormField name="image" control={form.control} render={() => <Input type="hidden" />} />
            <FormMessage>{form.formState.errors.image?.message as string}</FormMessage>

            <Button type="submit" className="w-full bg-primary hover:bg-primary/90" size="lg" disabled={isProcessing || isPending || !form.formState.isValid}>
              {isPending ? (
                <LoaderCircle className="animate-spin mr-2" />
              ) : (
                <Send className="mr-2" />
              )}
              Submit Report
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
