import React from 'react';
import { NeuCard } from '../../components/ui/NeuCard';

interface PlaceholderPageProps {
    title: string;
    description: string;
    icon?: string;
}

export function PlaceholderPage({ title, description, icon = '🚧' }: PlaceholderPageProps) {
    return (
        <div className="h-full overflow-y-auto p-6">
            <h1 className="font-heading text-2xl uppercase mb-4">{title}</h1>
            <NeuCard padding="lg" hover={false} className="text-center">
                <span className="text-4xl block mb-3">{icon}</span>
                <p className="font-heading text-lg uppercase mb-2">Coming Soon</p>
                <p className="font-body text-sm text-[var(--text-secondary)]">{description}</p>
            </NeuCard>
        </div>
    );
}

// Pages that use the placeholder
export function GistsPage() {
    return <PlaceholderPage title="Gists" description="Manage your gists — create, edit, star, and share code snippets." icon="📋" />;
}

export function OrgsPage() {
    return <PlaceholderPage title="Organizations" description="View and manage your organization memberships, teams, and repos." icon="🏢" />;
}

export function ProfilePage() {
    return <PlaceholderPage title="Profile" description="Edit your bio, pinned repos, and profile README." icon="👤" />;
}

export function IssuesPage() {
    return <PlaceholderPage title="Issues" description="View and manage issues assigned to you across all repos." icon="🔴" />;
}

export function PullsPage() {
    return <PlaceholderPage title="Pull Requests" description="View and manage pull requests you've created or been assigned." icon="🔀" />;
}

export function ProjectsPage() {
    return <PlaceholderPage title="Projects" description="View and manage your GitHub Projects (v2)." icon="📊" />;
}

export function ActionsPage() {
    return <PlaceholderPage title="Actions" description="View workflow runs across your repositories." icon="⚡" />;
}
