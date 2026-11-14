import React from 'react';
import { IdeasWorkspace } from '../ideas/IdeasWorkspace';

interface DashboardIdeasManagementSectionProps {
  onOpenNewIdeaExternal?: () => void;
}

export const DashboardIdeasManagementSection: React.FC<DashboardIdeasManagementSectionProps> = () => {
  return (
    <section id="ideas-management" className="pt-4 border-t border-[var(--border-subtle)]">
      <IdeasWorkspace
        title="Ideas Management"
        subtitle="Capture and track your content, project, and business ideas."
        compactHeader
      />
    </section>
  );
};
