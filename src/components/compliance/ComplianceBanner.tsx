'use client';

import { useState } from 'react';
import { Button } from '@/components/ui';
import { ComplianceForm } from './ComplianceForm';
import { useRaffleStore } from '@/store/raffle-store';

export function ComplianceBanner() {
  const [showForm, setShowForm] = useState(false);
  const { compliance } = useRaffleStore();

  const hasComplianceInfo = Boolean(
    compliance.organizationName ||
    compliance.federalEIN ||
    compliance.responsiblePerson
  );

  return (
    <>
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <svg
              className="w-5 h-5 text-amber-600 dark:text-amber-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-amber-800 dark:text-amber-200">
              California Raffle Compliance
            </h4>
            <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
              {hasComplianceInfo ? (
                <>
                  Compliance information has been added. This will be included
                  in the Excel export for your records.
                </>
              ) : (
                <>
                  If this raffle is being conducted in California, you may need
                  to include compliance information in your records. This is
                  optional but recommended for fundraising raffles.
                </>
              )}
            </p>
            <div className="mt-3">
              <Button
                variant={hasComplianceInfo ? 'outline' : 'primary'}
                size="sm"
                onClick={() => setShowForm(true)}
              >
                {hasComplianceInfo ? 'Edit Compliance Info' : 'Add Compliance Info'}
              </Button>
            </div>
          </div>
          {hasComplianceInfo && (
            <div className="flex-shrink-0">
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
                <svg
                  className="w-3 h-3 mr-1"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                Added
              </span>
            </div>
          )}
        </div>
      </div>

      <ComplianceForm open={showForm} onClose={() => setShowForm(false)} />
    </>
  );
}
