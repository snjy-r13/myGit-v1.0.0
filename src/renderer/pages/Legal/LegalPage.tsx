import React from 'react';
import { NeuCard } from '../../components/ui/NeuCard';
import { NeuButton } from '../../components/ui/NeuButton';
import { ArrowLeft, Shield, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function LegalPage() {
    const navigate = useNavigate();

    return (
        <div className="h-full overflow-y-auto p-6 space-y-8 bg-[var(--bg-primary)]">
            <div className="flex items-center gap-3">
                <button onClick={() => navigate(-1)} className="hover:text-[var(--accent-blue)]">
                    <ArrowLeft size={20} />
                </button>
                <h1 className="font-heading text-2xl uppercase">Legal Documents</h1>
            </div>

            {/* Privacy Policy */}
            <section className="space-y-4">
                <h2 className="font-heading text-lg uppercase flex items-center gap-2">
                    <Shield size={20} className="text-[var(--accent-green)]" />
                    Privacy Policy
                </h2>
                <NeuCard padding="lg" hover={false}>
                    <div className="prose prose-sm max-w-none font-body text-[var(--text-primary)] space-y-4">
                        <p><strong>Effective Date:</strong> February 27, 2026</p>
                        <p>At myGit, we prioritize your privacy. As a local-first application, our data handling is designed to be as transparent and minimal as possible.</p>

                        <h3 className="font-heading text-sm uppercase">1. Data Collection</h3>
                        <p>myGit DOES NOT collect or store your source code, personal information, or GitHub credentials on any central server. All authentication tokens and repository metadata are stored EXCLUSIVELY on your local machine.</p>

                        <h3 className="font-heading text-sm uppercase">2. Third-Party Services</h3>
                        <p>We interact directly with the GitHub API to provide repository management features. Your use of myGit is subject to GitHub's Privacy Policy and Terms of Service.</p>

                        <h3 className="font-heading text-sm uppercase">3. Local Storage</h3>
                        <p>Encrypted tokens and app preferences are saved locally using Electron Store. You can delete all local data at any time through the app settings.</p>
                    </div>
                </NeuCard>
            </section>

            {/* Terms of Service */}
            <section className="space-y-4">
                <h2 className="font-heading text-lg uppercase flex items-center gap-2">
                    <FileText size={20} className="text-[var(--accent-yellow)]" />
                    Terms of Service
                </h2>
                <NeuCard padding="lg" hover={false}>
                    <div className="prose prose-sm max-w-none font-body text-[var(--text-primary)] space-y-4">
                        <h3 className="font-heading text-sm uppercase">1. Acceptance of Terms</h3>
                        <p>By using myGit, you agree to comply with these terms. myGit is provided "as is" without warranty of any kind.</p>

                        <h3 className="font-heading text-sm uppercase">2. Proper Use</h3>
                        <p>You are responsible for all activities performed through the application. You must not use myGit for any illegal or unauthorized purpose.</p>

                        <h3 className="font-heading text-sm uppercase">3. Limitation of Liability</h3>
                        <p>myGit authors shall not be liable for any damages resulting from the use or inability to use the software, including data loss or security breaches on your local machine.</p>
                    </div>
                </NeuCard>
            </section>

            <div className="flex justify-center pt-4 pb-8">
                <NeuButton onClick={() => navigate(-1)} variant="blue">Back to App</NeuButton>
            </div>
        </div>
    );
}
