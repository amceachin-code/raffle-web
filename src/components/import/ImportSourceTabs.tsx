'use client';

import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui';
import type { ImportSource } from '@/core/types';
import type { ReactNode } from 'react';

// Icons
function PencilIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </svg>
  );
}

function DocumentIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}

function GoogleDriveIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 2 8 14H4L12 2Z" />
      <path d="M8 22h12l-4-8H4l4 8Z" />
      <path d="m20 16-8-14" />
    </svg>
  );
}

interface ImportSourceTabsProps {
  activeTab: ImportSource;
  onTabChange: (tab: ImportSource) => void;
  dataType: 'participants' | 'prizes';
  manualContent: ReactNode;
  csvContent: ReactNode;
  googleDriveContent: ReactNode;
}

export function ImportSourceTabs({
  activeTab,
  onTabChange,
  dataType,
  manualContent,
  csvContent,
  googleDriveContent,
}: ImportSourceTabsProps) {
  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) => onTabChange(value as ImportSource)}
      defaultValue="manual"
    >
      <TabsList>
        <TabsTrigger value="manual" icon={<PencilIcon />}>
          Manual Entry
        </TabsTrigger>
        <TabsTrigger value="csv" icon={<DocumentIcon />}>
          Upload CSV
        </TabsTrigger>
        <TabsTrigger value="google-drive" icon={<GoogleDriveIcon />}>
          Google Drive
        </TabsTrigger>
      </TabsList>

      <TabsContent value="manual" className="mt-6">
        {manualContent}
      </TabsContent>

      <TabsContent value="csv" className="mt-6">
        {csvContent}
      </TabsContent>

      <TabsContent value="google-drive" className="mt-6">
        {googleDriveContent}
      </TabsContent>
    </Tabs>
  );
}
