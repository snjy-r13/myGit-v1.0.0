import { Octokit } from '@octokit/rest';

let octokitInstance: Octokit | null = null;

export function getOctokit(token: string): Octokit {
    if (!octokitInstance) {
        octokitInstance = new Octokit({
            auth: token,
            userAgent: 'myGit Desktop v1.0.0',
        });
    }
    return octokitInstance;
}

export function resetOctokit() {
    octokitInstance = null;
}

// Common API helpers
export async function fetchUser(token: string) {
    const octokit = getOctokit(token);
    const { data } = await octokit.users.getAuthenticated();
    return data;
}

export async function fetchRepos(token: string, page = 1, perPage = 30) {
    const octokit = getOctokit(token);
    const { data } = await octokit.repos.listForAuthenticatedUser({
        sort: 'updated',
        per_page: perPage,
        page,
    });
    return data;
}

export async function fetchNotifications(token: string) {
    const octokit = getOctokit(token);
    const { data } = await octokit.activity.listNotificationsForAuthenticatedUser();
    return data;
}

export async function fetchEvents(token: string, username: string) {
    const octokit = getOctokit(token);
    const { data } = await octokit.activity.listEventsForAuthenticatedUser({ username });
    return data;
}

export async function searchRepos(token: string, query: string) {
    const octokit = getOctokit(token);
    const { data } = await octokit.search.repos({ q: query, sort: 'stars' });
    return data;
}

export async function fetchRepoDetails(token: string, owner: string, repo: string) {
    const octokit = getOctokit(token);
    const { data } = await octokit.repos.get({ owner, repo });
    return data;
}

export async function fetchRepoContents(token: string, owner: string, repo: string, path = '', ref?: string) {
    const octokit = getOctokit(token);
    const { data } = await octokit.repos.getContent({ owner, repo, path, ref });
    return data;
}

export async function fetchRepoBranches(token: string, owner: string, repo: string) {
    const octokit = getOctokit(token);
    const { data } = await octokit.repos.listBranches({ owner, repo, per_page: 100 });
    return data;
}

export async function fetchRepoCommits(token: string, owner: string, repo: string, sha?: string) {
    const octokit = getOctokit(token);
    const { data } = await octokit.repos.listCommits({ owner, repo, sha, per_page: 30 });
    return data;
}

export async function starRepo(token: string, owner: string, repo: string) {
    const octokit = getOctokit(token);
    await octokit.activity.starRepoForAuthenticatedUser({ owner, repo });
}

export async function unstarRepo(token: string, owner: string, repo: string) {
    const octokit = getOctokit(token);
    await octokit.activity.unstarRepoForAuthenticatedUser({ owner, repo });
}

export async function forkRepo(token: string, owner: string, repo: string) {
    const octokit = getOctokit(token);
    const { data } = await octokit.repos.createFork({ owner, repo });
    return data;
}

export async function createRepo(token: string, name: string, isPrivate = false, description = '') {
    const octokit = getOctokit(token);
    const { data } = await octokit.repos.createForAuthenticatedUser({ name, private: isPrivate, description });
    return data;
}

export async function deleteRepo(token: string, owner: string, repo: string) {
    const octokit = getOctokit(token);
    await octokit.repos.delete({ owner, repo });
}
