
import { PullRequest, PRMetrics } from "../types";

export const calculateMetrics = (prs: PullRequest[]): PRMetrics => {
  const mergedPrs = prs.filter(p => p.state === 'merged');
  const totalPrs = prs.length;

  if (totalPrs === 0) {
    return {
      averageCycleTimeHours: 0,
      averageLeadTimeHours: 0,
      averageTimeUntilFirstReviewHours: 0,
      mergedCount: 0,
      openCount: 0,
      reviewDepthAverage: 0,
      totalAdditions: 0,
      totalDeletions: 0
    };
  }

  let totalCycleTime = 0;
  let totalLeadTime = 0;
  let totalReviewWaitTime = 0;
  let reviewWaitCount = 0;
  let totalComments = 0;
  let totalAdditions = 0;
  let totalDeletions = 0;

  prs.forEach(pr => {
    const created = new Date(pr.createdAt).getTime();
    totalComments += pr.commentsCount;
    totalAdditions += pr.linesAdded;
    totalDeletions += pr.linesRemoved;

    if (pr.firstReviewAt) {
      totalReviewWaitTime += (new Date(pr.firstReviewAt).getTime() - created);
      reviewWaitCount++;
    }

    if (pr.mergedAt) {
      const merged = new Date(pr.mergedAt).getTime();
      totalCycleTime += (merged - created);
      totalLeadTime += (merged - created); // Simplified for this demo
    }
  });

  return {
    averageCycleTimeHours: mergedPrs.length ? (totalCycleTime / mergedPrs.length / (1000 * 60 * 60)) : 0,
    averageLeadTimeHours: mergedPrs.length ? (totalLeadTime / mergedPrs.length / (1000 * 60 * 60)) : 0,
    averageTimeUntilFirstReviewHours: reviewWaitCount ? (totalReviewWaitTime / reviewWaitCount / (1000 * 60 * 60)) : 0,
    mergedCount: mergedPrs.length,
    openCount: prs.filter(p => p.state === 'open').length,
    reviewDepthAverage: totalComments / totalPrs,
    totalAdditions,
    totalDeletions
  };
};
