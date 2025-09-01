'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { db, storage } from '@/lib/firebase';
import { addDoc, collection, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import type { IssueStatus } from '@/types';

const issueSchema = z.object({
  description: z.string().min(1, 'Description is required.'),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
});

export async function submitIssue(formData: FormData) {
  const image = formData.get('image') as File;
  if (!image || image.size === 0) {
    return { error: 'Image is required.' };
  }

  const parsed = issueSchema.safeParse({
    description: formData.get('description'),
    latitude: formData.get('latitude'),
    longitude: formData.get('longitude'),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors.map((e) => e.message).join(', ') };
  }

  try {
    // 1. Upload image to Firebase Storage
    const storageRef = ref(storage, `issues/${Date.now()}_${image.name}`);
    const snapshot = await uploadBytes(storageRef, image);
    const imageUrl = await getDownloadURL(snapshot.ref);

    // 2. Add issue to Firestore
    await addDoc(collection(db, 'issues'), {
      description: parsed.data.description,
      imageUrl,
      location: {
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
      },
      status: 'New',
      timestamp: serverTimestamp(),
    });

    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error submitting issue:', error);
    return { error: 'Failed to submit issue. Please try again.' };
  }
}

export async function updateIssueStatus(issueId: string, status: IssueStatus) {
  if (!issueId || !status) {
    return { error: 'Issue ID and status are required.' };
  }

  try {
    const issueRef = doc(db, 'issues', issueId);
    await updateDoc(issueRef, { status });

    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error updating status:', error);
    return { error: 'Failed to update status.' };
  }
}
