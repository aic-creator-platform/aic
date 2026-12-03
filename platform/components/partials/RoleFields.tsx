'use client';
/* AIC Creator Platform: invite a user: the Brand field shows only when Role is Brand (copy.md). */
import { useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';

export function RoleFields({ brandSelect }: { brandSelect: ReactNode }) {
  const [role, setRole] = useState('Brand');
  return (
    <>
      <div className="a-field">
        <label className="a-field__label" htmlFor="iu-role">
          Role
        </label>
        <span className="a-select -field">
          <select id="iu-role" name="role" value={role} onChange={(e) => setRole(e.target.value)}>
            <option>Admin</option>
            <option>Brand</option>
            <option>Creator</option>
          </select>
          <Icon name="i-chev" />
        </span>
      </div>
      <div className="a-field" data-role-brand="" hidden={role !== 'Brand'}>
        <label className="a-field__label" htmlFor="iu-brand">
          Brand
        </label>
        <span className="a-select -field">
          {brandSelect}
          <Icon name="i-chev" />
        </span>
      </div>
    </>
  );
}
