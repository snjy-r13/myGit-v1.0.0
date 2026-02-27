import simpleGit, { SimpleGit, SimpleGitOptions } from 'simple-git';

export class GitService {
    private getGit(repoPath: string): SimpleGit {
        const options: Partial<SimpleGitOptions> = {
            baseDir: repoPath,
            binary: 'git',
            maxConcurrentProcesses: 6,
        };
        return simpleGit(options);
    }

    async clone(url: string, targetPath: string): Promise<void> {
        const git = simpleGit();
        await git.clone(url, targetPath);
    }

    async status(repoPath: string) {
        const git = this.getGit(repoPath);
        return await git.status();
    }

    async add(repoPath: string, files: string[]) {
        const git = this.getGit(repoPath);
        await git.add(files);
    }

    async commit(repoPath: string, message: string) {
        const git = this.getGit(repoPath);
        return await git.commit(message);
    }

    async push(repoPath: string, branch?: string) {
        const git = this.getGit(repoPath);
        if (branch) {
            await git.push('origin', branch);
        } else {
            await git.push();
        }
    }

    async pull(repoPath: string, branch?: string) {
        const git = this.getGit(repoPath);
        if (branch) {
            return await git.pull('origin', branch);
        }
        return await git.pull();
    }

    async fetch(repoPath: string) {
        const git = this.getGit(repoPath);
        await git.fetch();
    }

    async log(repoPath: string, maxCount: number = 50) {
        const git = this.getGit(repoPath);
        return await git.log({ maxCount });
    }

    async branches(repoPath: string) {
        const git = this.getGit(repoPath);
        return await git.branch(['-a']);
    }

    async checkout(repoPath: string, branch: string) {
        const git = this.getGit(repoPath);
        await git.checkout(branch);
    }

    async createBranch(repoPath: string, branch: string) {
        const git = this.getGit(repoPath);
        await git.checkoutLocalBranch(branch);
    }

    async deleteBranch(repoPath: string, branch: string) {
        const git = this.getGit(repoPath);
        await git.deleteLocalBranch(branch);
    }

    async stash(repoPath: string) {
        const git = this.getGit(repoPath);
        await git.stash();
    }

    async stashPop(repoPath: string) {
        const git = this.getGit(repoPath);
        await git.stash(['pop']);
    }

    async init(repoPath: string) {
        const git = this.getGit(repoPath);
        await git.init();
    }

    async addRemote(repoPath: string, name: string, url: string) {
        const git = this.getGit(repoPath);
        await git.addRemote(name, url);
    }

    async merge(repoPath: string, branch: string) {
        const git = this.getGit(repoPath);
        return await git.merge([branch]);
    }

    async rebase(repoPath: string, branch: string) {
        const git = this.getGit(repoPath);
        return await git.rebase([branch]);
    }

    async diff(repoPath: string) {
        const git = this.getGit(repoPath);
        return await git.diff();
    }

    async diffSummary(repoPath: string) {
        const git = this.getGit(repoPath);
        return await git.diffSummary();
    }

    async tags(repoPath: string) {
        const git = this.getGit(repoPath);
        return await git.tags();
    }

    async addTag(repoPath: string, tag: string) {
        const git = this.getGit(repoPath);
        await git.addTag(tag);
    }
}
