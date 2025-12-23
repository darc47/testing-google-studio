
import { RepoFile } from '../types';

export const fetchRepoContents = async (repoUrl: string, path: string = ''): Promise<RepoFile[]> => {
  try {
    // Basic extraction of owner/repo from URL
    const cleanUrl = repoUrl.replace('https://github.com/', '').replace(/\/$/, '');
    const [owner, repo] = cleanUrl.split('/');
    
    if (!owner || !repo) throw new Error('Invalid GitHub URL format');

    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      if (response.status === 403) throw new Error('GitHub API Rate limit exceeded. Please try again later.');
      throw new Error('Failed to fetch repository contents');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching repo:', error);
    throw error;
  }
};

export const fetchFileContent = async (downloadUrl: string): Promise<string> => {
  const response = await fetch(downloadUrl);
  if (!response.ok) throw new Error('Failed to fetch file content');
  return await response.text();
};
