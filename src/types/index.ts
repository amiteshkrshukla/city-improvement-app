import { Timestamp } from "firebase/firestore";

export type IssueStatus = 'New' | 'In Progress' | 'Resolved';

export interface Issue {
  id: string;
  description: string;
  imageUrl: string;
  location: {
    latitude: number;
    longitude: number;
  };
  status: IssueStatus;
  timestamp: Timestamp;
}
