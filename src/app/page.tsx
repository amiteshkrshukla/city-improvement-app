import { Suspense } from 'react';
import IssueReporter from '@/components/issue-reporter';
import AdminDashboard from '@/components/admin-dashboard';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  return (
    <main className="container mx-auto p-4 md:p-8">
      <header className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">Civisight</h1>
        <p className="text-muted-foreground mt-2 text-lg">Your eyes on the city. Report issues, see change.</p>
      </header>

      <div className="grid grid-cols-1 gap-12">
        <IssueReporter />
        
        <Separator />

        <section>
          <h2 className="text-3xl font-bold font-headline mb-6 text-center md:text-left">Admin Dashboard</h2>
          <Suspense fallback={<AdminDashboardSkeleton />}>
            <AdminDashboard />
          </Suspense>
        </section>
      </div>
    </main>
  );
}

function AdminDashboardSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[...Array(3)].map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="flex flex-col space-y-3">
      <Skeleton className="h-[225px] w-full rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-[250px]" />
        <Skeleton className="h-4 w-[200px]" />
      </div>
    </div>
  )
}
