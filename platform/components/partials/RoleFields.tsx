'use client';
/* AIC Creator Platform: invite a user: the Brand field shows only when Role is Brand (copy.md). */
import { useState, type ReactNode } from 'react';
import { Dropdown } from '@/components/ui/Dropdown';

export function RoleFields({ brandSelect }: { brandSelect: ReactNode }) {
  const [role, setRole] = useState('Brand');
  return (
    <>
      <div className="a-field">
        <label className="a-field__label" htmlFor="iu-role">
          Role
        </label>
        <Dropdown
          id="iu-role"
          name="role"
          value={role}
          onChange={setRole}
          options={['Admin', 'Brand', 'Creator'].map((r) => ({ value: r, label: r }))}
        />
      </div>
      <div className="a-field" data-role-brand="" hidden={role !== 'Brand'}>
        <label className="a-field__label" htmlFor="iu-brand">
          Brand
        </label>
        {brandSelect}
      </div>
    </>
  );
}
