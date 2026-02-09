
import { PullRequest, ConnectorConfig } from "../types";

/**
 * Normalizes a URL or slug into an owner/repo or organization/project format
 */
const normalizeRepoPath = (path: string, provider: string): string => {
  let clean = path.trim().replace(/\/$/, "");
  if (provider === 'github') {
    // Handle full URLs like https://github.com/owner/repo or github.com/owner/repo
    if (clean.includes("github.com/")) {
      return clean.split("github.com/")[1].split("?")[0];
    }
  } else if (provider === 'azure_devops') {
    // Handle full URLs like https://dev.azure.com/org/project
    if (clean.includes("dev.azure.com/")) {
      return clean.split("dev.azure.com/")[1].split("?")[0];
    }
  }
  return clean;
};

/**
 * Normalizes GitHub PR data into our internal PullRequest type
 */
const transformGitHubPR = (ghPr: any): PullRequest => ({
  id: ghPr.number.toString(),
  title: ghPr.title,
  author: ghPr.user.login,
  state: ghPr.merged_at ? 'merged' : ghPr.state,
  createdAt: ghPr.created_at,
  mergedAt: ghPr.merged_at || undefined,
  closedAt: ghPr.closed_at || undefined,
  commentsCount: ghPr.comments || 0,
  reviewers: ghPr.requested_reviewers?.map((r: any) => r.login) || [],
  linesAdded: 0, 
  linesRemoved: 0,
  labels: ghPr.labels?.map((l: any) => l.name) || []
});

/**
 * Normalizes Azure DevOps PR data into our internal PullRequest type
 */
const transformAzurePR = (adoPr: any): PullRequest => ({
  id: adoPr.pullRequestId.toString(),
  title: adoPr.title,
  author: adoPr.createdBy.displayName,
  state: adoPr.status === 'completed' ? 'merged' : (adoPr.status === 'active' ? 'open' : 'closed'),
  createdAt: adoPr.creationDate,
  mergedAt: adoPr.closedDate || undefined,
  closedAt: adoPr.closedDate || undefined,
  commentsCount: 0,
  reviewers: adoPr.reviewers?.map((r: any) => r.displayName) || [],
  linesAdded: 0,
  linesRemoved: 0,
  labels: []
});

export const fetchLivePRs = async (config: ConnectorConfig): Promise<PullRequest[]> => {
  if (config.provider === 'demo') {
    return []; 
  }

  const { provider, repoUrl, token } = config;
  const path = normalizeRepoPath(repoUrl, provider);

  if (!path || path.split('/').length < 2) {
    throw new Error(`Invalid repository path format. Use 'owner/repo' or a full URL.`);
  }

  try {
    if (provider === 'github') {
      const url = `https://api.github.com/repos/${path}/pulls?state=all&per_page=30`;
      const headers: HeadersInit = {
        'Accept': 'application/vnd.github.v3+json',
      };
      
      if (token) {
        // Use Bearer for GitHub PATs (standard)
        headers['Authorization'] = `Bearer ${token.trim()}`;
      }

      const response = await fetch(url, { headers, mode: 'cors' });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(`GitHub API Error (${response.status}): ${errorData.message || response.statusText}`);
      }
      
      const data = await response.json();
      return data.map(transformGitHubPR);
    }

    if (provider === 'azure_devops') {
      // Azure typically expects {org}/{project} in the path
      const url = `https://dev.azure.com/${path}/_apis/git/pullrequests?api-version=7.1&searchCriteria.status=all`;
      const headers: HeadersInit = {
        'Accept': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Basic ${btoa(':' + token.trim())}`;
      }

      const response = await fetch(url, { headers, mode: 'cors' });

      if (!response.ok) {
        throw new Error(`Azure DevOps Error (${response.status}): ${response.statusText}`);
      }
      
      const data = await response.json();
      return (data.value || []).map(transformAzurePR);
    }

    return [];
  } catch (error) {
    console.error("fetchLivePRs Error:", error);
    // Rethrow a user-friendly message
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error("Network Error: 'Failed to fetch'. This often happens due to CORS, an invalid URL, or blocked network access. Check your connectivity and PAT.");
    }
    throw error;
  }
};
