
import { PullRequest } from './types';

export const MOCK_PRS: PullRequest[] = [
  {
    id: "PR-1201",
    title: "feat: implement auth middleware for new API gateway",
    author: "sarah_eng",
    state: "merged",
    createdAt: "2024-05-10T09:00:00Z",
    firstReviewAt: "2024-05-10T11:30:00Z",
    mergedAt: "2024-05-11T14:00:00Z",
    commentsCount: 12,
    reviewers: ["dev_john", "senior_mark"],
    linesAdded: 450,
    linesRemoved: 50,
    labels: ["feature", "priority-high"]
  },
  {
    id: "PR-1202",
    title: "fix: resolve race condition in cache invalidation",
    author: "dev_john",
    state: "merged",
    createdAt: "2024-05-12T14:20:00Z",
    firstReviewAt: "2024-05-12T14:45:00Z",
    mergedAt: "2024-05-12T16:00:00Z",
    commentsCount: 3,
    reviewers: ["sarah_eng"],
    linesAdded: 12,
    linesRemoved: 8,
    labels: ["bug", "critical"]
  },
  {
    id: "PR-1203",
    title: "chore: update dependencies and bump version",
    author: "auto_bot",
    state: "merged",
    createdAt: "2024-05-13T02:00:00Z",
    firstReviewAt: "2024-05-13T09:00:00Z",
    mergedAt: "2024-05-13T09:30:00Z",
    commentsCount: 0,
    reviewers: ["senior_mark"],
    linesAdded: 89,
    linesRemoved: 89,
    labels: ["chore"]
  },
  {
    id: "PR-1204",
    title: "feat: analytics dashboard V2 UI implementation",
    author: "ux_lily",
    state: "open",
    createdAt: "2024-05-14T10:00:00Z",
    firstReviewAt: "2024-05-15T15:00:00Z",
    commentsCount: 24,
    reviewers: ["sarah_eng", "dev_john"],
    linesAdded: 1200,
    linesRemoved: 200,
    labels: ["ui", "wip"]
  },
  {
    id: "PR-1205",
    title: "refactor: optimize database queries for reporting",
    author: "senior_mark",
    state: "merged",
    createdAt: "2024-05-15T08:00:00Z",
    firstReviewAt: "2024-05-15T10:00:00Z",
    mergedAt: "2024-05-17T11:00:00Z",
    commentsCount: 15,
    reviewers: ["sarah_eng"],
    linesAdded: 340,
    linesRemoved: 120,
    labels: ["performance"]
  }
];
