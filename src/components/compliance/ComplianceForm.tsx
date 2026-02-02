'use client';

import { useState } from 'react';
import { Button, Card, Input, Dialog, DialogActions } from '@/components/ui';
import { useRaffleStore } from '@/store/raffle-store';

interface ComplianceFormProps {
  open: boolean;
  onClose: () => void;
}

export function ComplianceForm({ open, onClose }: ComplianceFormProps) {
  const { compliance, setCompliance } = useRaffleStore();

  const [formData, setFormData] = useState({
    organizationName: compliance.organizationName || '',
    organizationAddress: compliance.organizationAddress || '',
    federalEIN: compliance.federalEIN || '',
    stateRegistrationNumber: compliance.stateRegistrationNumber || '',
    rafflePurpose: compliance.rafflePurpose || '',
    totalTicketsSold: compliance.totalTicketsSold?.toString() || '',
    ticketPrice: compliance.ticketPrice?.toString() || '',
    totalGrossReceipts: compliance.totalGrossReceipts?.toString() || '',
    totalPrizeValue: compliance.totalPrizeValue?.toString() || '',
    netProceeds: compliance.netProceeds?.toString() || '',
    responsiblePerson: compliance.responsiblePerson || '',
    responsiblePersonTitle: compliance.responsiblePersonTitle || '',
    responsiblePersonPhone: compliance.responsiblePersonPhone || '',
    responsiblePersonEmail: compliance.responsiblePersonEmail || '',
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    setCompliance({
      organizationName: formData.organizationName || undefined,
      organizationAddress: formData.organizationAddress || undefined,
      federalEIN: formData.federalEIN || undefined,
      stateRegistrationNumber: formData.stateRegistrationNumber || undefined,
      rafflePurpose: formData.rafflePurpose || undefined,
      totalTicketsSold: formData.totalTicketsSold
        ? parseInt(formData.totalTicketsSold, 10)
        : undefined,
      ticketPrice: formData.ticketPrice
        ? parseFloat(formData.ticketPrice)
        : undefined,
      totalGrossReceipts: formData.totalGrossReceipts
        ? parseFloat(formData.totalGrossReceipts)
        : undefined,
      totalPrizeValue: formData.totalPrizeValue
        ? parseFloat(formData.totalPrizeValue)
        : undefined,
      netProceeds: formData.netProceeds
        ? parseFloat(formData.netProceeds)
        : undefined,
      responsiblePerson: formData.responsiblePerson || undefined,
      responsiblePersonTitle: formData.responsiblePersonTitle || undefined,
      responsiblePersonPhone: formData.responsiblePersonPhone || undefined,
      responsiblePersonEmail: formData.responsiblePersonEmail || undefined,
      raffleDate: new Date(),
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} title="California Compliance Information">
      <div className="max-h-[60vh] overflow-y-auto space-y-6 pr-2">
        {/* Organization Info */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
            Organization Information
          </h4>
          <div className="space-y-3">
            <Input
              label="Organization Name"
              value={formData.organizationName}
              onChange={(e) => handleChange('organizationName', e.target.value)}
              placeholder="Example Nonprofit Inc."
            />
            <Input
              label="Organization Address"
              value={formData.organizationAddress}
              onChange={(e) => handleChange('organizationAddress', e.target.value)}
              placeholder="123 Main St, City, CA 12345"
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Federal EIN"
                value={formData.federalEIN}
                onChange={(e) => handleChange('federalEIN', e.target.value)}
                placeholder="XX-XXXXXXX"
              />
              <Input
                label="State Registration #"
                value={formData.stateRegistrationNumber}
                onChange={(e) => handleChange('stateRegistrationNumber', e.target.value)}
                placeholder="CT-XXXXXX"
              />
            </div>
          </div>
        </div>

        {/* Raffle Details */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
            Raffle Details
          </h4>
          <div className="space-y-3">
            <Input
              label="Purpose of Raffle"
              value={formData.rafflePurpose}
              onChange={(e) => handleChange('rafflePurpose', e.target.value)}
              placeholder="Annual fundraiser for community programs"
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Total Tickets Sold"
                type="number"
                value={formData.totalTicketsSold}
                onChange={(e) => handleChange('totalTicketsSold', e.target.value)}
                placeholder="0"
              />
              <Input
                label="Ticket Price ($)"
                type="number"
                step="0.01"
                value={formData.ticketPrice}
                onChange={(e) => handleChange('ticketPrice', e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        {/* Financial Info */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
            Financial Information
          </h4>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <Input
                label="Gross Receipts ($)"
                type="number"
                step="0.01"
                value={formData.totalGrossReceipts}
                onChange={(e) => handleChange('totalGrossReceipts', e.target.value)}
                placeholder="0.00"
              />
              <Input
                label="Prize Value ($)"
                type="number"
                step="0.01"
                value={formData.totalPrizeValue}
                onChange={(e) => handleChange('totalPrizeValue', e.target.value)}
                placeholder="0.00"
              />
              <Input
                label="Net Proceeds ($)"
                type="number"
                step="0.01"
                value={formData.netProceeds}
                onChange={(e) => handleChange('netProceeds', e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        {/* Responsible Person */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
            Responsible Person
          </h4>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Name"
                value={formData.responsiblePerson}
                onChange={(e) => handleChange('responsiblePerson', e.target.value)}
                placeholder="John Doe"
              />
              <Input
                label="Title"
                value={formData.responsiblePersonTitle}
                onChange={(e) => handleChange('responsiblePersonTitle', e.target.value)}
                placeholder="Executive Director"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Phone"
                type="tel"
                value={formData.responsiblePersonPhone}
                onChange={(e) => handleChange('responsiblePersonPhone', e.target.value)}
                placeholder="(555) 123-4567"
              />
              <Input
                label="Email"
                type="email"
                value={formData.responsiblePersonEmail}
                onChange={(e) => handleChange('responsiblePersonEmail', e.target.value)}
                placeholder="contact@example.org"
              />
            </div>
          </div>
        </div>
      </div>

      <DialogActions>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSave}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
