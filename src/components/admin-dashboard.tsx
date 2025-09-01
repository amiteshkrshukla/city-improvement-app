'use client';

import { useEffect, useState, useTransition } from 'react';
import Image from 'next/image';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { db } from '@/lib/firebase';
import { Issue, IssueStatus } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MapPin, Calendar, LoaderCircle } from 'lucide-react';
import { updateIssueStatus } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

const statusColors: Record<IssueStatus, string> = {
  New: 'bg-blue-500',
  'In Progress': 'bg-yellow-500',
  Resolved: 'bg-green-500',
};

export default function AdminDashboard() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'issues'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const issuesData: Issue[] = [];
      querySnapshot.forEach((doc) => {
        issuesData.push({ id: doc.id, ...doc.data() } as Issue);
      });
      setIssues(issuesData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <div className="h-56 bg-muted rounded-t-lg"></div>
            <CardHeader><div className="h-6 w-3/4 bg-muted rounded"></div></CardHeader>
            <CardContent><div className="h-4 w-full bg-muted rounded"></div></CardContent>
            <CardFooter><div className="h-10 w-28 bg-muted rounded"></div></CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  if (issues.length === 0) {
    return <p className="text-center text-muted-foreground py-10">No issues reported yet.</p>;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {issues.map((issue) => (
        <IssueCard key={issue.id} issue={issue} />
      ))}
    </div>
  );
}

function IssueCard({ issue }: { issue: Issue }) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const handleStatusChange = (newStatus: IssueStatus) => {
    startTransition(async () => {
      const result = await updateIssueStatus(issue.id, newStatus);
      if (result?.error) {
        toast({ variant: 'destructive', title: 'Update Failed', description: result.error });
      } else {
        toast({ title: 'Status Updated', description: `Issue marked as ${newStatus}.` });
      }
    });
  };

  return (
    <Card className="flex flex-col shadow-md hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="p-0">
        <Image
          src={issue.imageUrl}
          alt={issue.description}
          width={400}
          height={250}
          className="rounded-t-lg object-cover w-full h-56"
          data-ai-hint="civic issue"
        />
      </CardHeader>
      <CardContent className="flex-grow p-4 space-y-3">
        <div className="flex justify-between items-start">
            <CardTitle className="text-lg font-semibold leading-tight">{issue.description}</CardTitle>
            <Badge className={`${statusColors[issue.status]} text-white`}>{issue.status}</Badge>
        </div>
        
        <div className="text-sm text-muted-foreground space-y-2">
            <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>
                    {issue.timestamp ? formatDistanceToNow(issue.timestamp.toDate(), { addSuffix: true }) : 'Just now'}
                </span>
            </div>
            <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <a 
                    href={`https://www.google.com/maps?q=${issue.location.latitude},${issue.location.longitude}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors"
                >
                    {issue.location.latitude.toFixed(4)}, {issue.location.longitude.toFixed(4)}
                </a>
            </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 bg-muted/50">
        <div className="flex items-center gap-2 w-full">
          <label htmlFor={`status-${issue.id}`} className="text-sm font-medium">Update Status:</label>
          {isPending && <LoaderCircle className="animate-spin h-4 w-4" />}
          <Select
            value={issue.status}
            onValueChange={(value: IssueStatus) => handleStatusChange(value)}
            disabled={isPending}
          >
            <SelectTrigger id={`status-${issue.id}`} className="flex-grow">
              <SelectValue placeholder="Change status..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="New">New</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardFooter>
    </Card>
  );
}
