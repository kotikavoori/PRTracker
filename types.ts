
export type ProviderType = 'github' | 'azure_devops' | 'demo';

export interface ConnectorConfig {
  provider: ProviderType;
  repoUrl: string;
  token: string;
  isConnected: boolean;
}

export interface AIModelConfig {
  intensity: 'balanced' | 'rigorous' | 'high-level';
  focus: 'velocity' | 'quality' | 'collaboration';
  customInstructions?: string;
}

export interface PullRequest {
  id: string;
  title: string;
  author: string;
  state: 'open' | 'merged' | 'closed';
  createdAt: string;
  firstReviewAt?: string;
  mergedAt?: string;
  closedAt?: string;
  commentsCount: number;
  reviewers: string[];
  linesAdded: number;
  linesRemoved: number;
  labels: string[];
}

export interface PRMetrics {
  averageCycleTimeHours: number;
  averageLeadTimeHours: number;
  averageTimeUntilFirstReviewHours: number;
  mergedCount: number;
  openCount: number;
  reviewDepthAverage: number;
  totalAdditions: number;
  totalDeletions: number;
}

export interface AIInsight {
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  recommendation: string;
}
