import React, { lazy, Suspense } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { NeuSkeleton } from '../components/ui/NeuSkeleton';

// Lazy load all pages
const LoginPage = lazy(() => import('../pages/Login/LoginPage').then(m => ({ default: m.LoginPage })));
const HomePage = lazy(() => import('../pages/Home/HomePage').then(m => ({ default: m.HomePage })));
const RepoListPage = lazy(() => import('../pages/Repos/RepoListPage').then(m => ({ default: m.RepoListPage })));
const RepoDetailPage = lazy(() => import('../pages/Repos/RepoDetailPage').then(m => ({ default: m.RepoDetailPage })));
const NotificationsPage = lazy(() => import('../pages/Notifications/NotificationsPage').then(m => ({ default: m.NotificationsPage })));
const ExplorePage = lazy(() => import('../pages/Explore/ExplorePage').then(m => ({ default: m.ExplorePage })));
const AppSettingsPage = lazy(() => import('../pages/Settings/AppSettingsPage').then(m => ({ default: m.AppSettingsPage })));
const PushPage = lazy(() => import('../pages/Push/PushPage').then(m => ({ default: m.PushPage })));
const LegalPage = lazy(() => import('../pages/Legal/LegalPage').then(m => ({ default: m.LegalPage })));

function LazyFallback() {
    return (
        <div className="p-6 space-y-4">
            <NeuSkeleton height="32px" width="200px" />
            <NeuSkeleton height="200px" />
            <NeuSkeleton height="100px" />
        </div>
    );
}

export function AppRouter({ isAuthenticated }: { isAuthenticated: boolean }) {
    if (!isAuthenticated) {
        return (
            <Suspense fallback={<LazyFallback />}>
                <Routes>
                    <Route path="/legal" element={<LegalPage />} />
                    <Route path="*" element={<LoginPage />} />
                </Routes>
            </Suspense>
        );
    }

    return (
        <Suspense fallback={<LazyFallback />}>
            <Routes>
                <Route path="/" element={<Navigate to="/home" replace />} />
                <Route path="/home" element={<HomePage />} />
                <Route path="/repos" element={<RepoListPage />} />
                <Route path="/repos/*" element={<RepoDetailPage />} />
                <Route path="/push" element={<PushPage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/settings" element={<AppSettingsPage />} />
                <Route path="/legal" element={<LegalPage />} />
                <Route path="/issues" element={<LazyPlaceholder name="Issues" />} />
                <Route path="/pulls" element={<LazyPlaceholder name="Pull Requests" />} />
                <Route path="/gists" element={<LazyPlaceholder name="Gists" />} />
                <Route path="/orgs" element={<LazyPlaceholder name="Organizations" />} />
                <Route path="/projects" element={<LazyPlaceholder name="Projects" />} />
                <Route path="/actions" element={<LazyPlaceholder name="Actions" />} />
                <Route path="/profile" element={<LazyPlaceholder name="Profile" />} />
                <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
        </Suspense>
    );
}

// Inline placeholder for routes not yet fully built
function LazyPlaceholder({ name }: { name: string }) {
    return (
        <div className="h-full overflow-y-auto p-6">
            <h1 className="font-heading text-2xl uppercase mb-4">{name}</h1>
            <div className="neu-card p-8 text-center">
                <span className="text-4xl block mb-3">🚧</span>
                <p className="font-heading text-lg uppercase mb-2">Coming Soon</p>
                <p className="font-body text-sm text-[var(--text-secondary)]">
                    Full {name.toLowerCase()} management is under development.
                </p>
            </div>
        </div>
    );
}
