'use client';
/* AIC Creator Platform: the audit log's filters (R24). Actor, action, target type and a date range narrow the rows;
   Export CSV writes exactly the rows on screen, with ISO times. */
import { useMemo, useState } from 'react';
import { AuditTable } from '@/components/partials/AuditTable';
import { Icon } from '@/components/ui/Icon';
import { downloadText, toCsv } from '@/lib/client/files';
import { AUDIT_TARGET_TYPES, type AuditEvent } from '@/lib/audit-targets';
import { Dropdown } from '@/components/ui/Dropdown';
import { DatePicker } from '@/components/ui/DatePicker';

const ALL = '';

function Select({
  label,
  value,
  options,
  all,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  all: string;
  onChange: (v: string) => void;
}) {
  return (
    <Dropdown
      className="-pill m-audit__select"
      label={label}
      value={value}
      onChange={onChange}
      options={[{ value: ALL, label: all }, ...options.map((o) => ({ value: o, label: o }))]}
    />
  );
}

const unique = (list: string[]) => [...new Set(list)].sort((a, b) => a.localeCompare(b));

export function AuditLog({ events, csvName = 'aic-audit-log' }: { events: AuditEvent[]; csvName?: string }) {
  const [actor, setActor] = useState(ALL);
  const [action, setAction] = useState(ALL);
  const [type, setType] = useState(ALL);
  const [from, setFrom] = useState(ALL);
  const [to, setTo] = useState(ALL);

  const actors = useMemo(() => unique(events.map((e) => e.actor.name)), [events]);
  const actions = useMemo(() => unique(events.map((e) => e.action.label)), [events]);
  const types = useMemo(() => AUDIT_TARGET_TYPES.filter((t) => events.some((e) => e.target.type === t)), [events]);
  const days = useMemo(() => events.map((e) => e.at.slice(0, 10)).sort(), [events]);
  const first = days[0] ?? '';
  const last = days[days.length - 1] ?? '';

  const rows = events.filter((e) => {
    const day = e.at.slice(0, 10);
    return (
      (!actor || e.actor.name === actor) &&
      (!action || e.action.label === action) &&
      (!type || e.target.type === type) &&
      (!from || day >= from) &&
      (!to || day <= to)
    );
  });
  const filtered = !!(actor || action || type || from || to);

  function clear() {
    setActor(ALL);
    setAction(ALL);
    setType(ALL);
    setFrom(ALL);
    setTo(ALL);
  }

  function exportCsv() {
    const head = [
      'Time',
      'Actor',
      'Actor email',
      'Role',
      'Action',
      'Target type',
      'Target',
      'Brand',
      'Before',
      'After',
      'Note',
    ];
    const body = rows.map((e) => [
      e.at,
      e.actor.name,
      e.actor.email ?? '',
      e.actor.role,
      e.action.label,
      e.target.type,
      e.target.label,
      e.brand ?? '',
      e.before ?? '',
      e.after ?? '',
      e.note ?? '',
    ]);
    downloadText(toCsv([head, ...body]), csvName + '.csv');
  }

  return (
    <section className="m-audit" aria-label="Audit log">
      <div className="m-toolbar m-audit__bar">
        <Select label="Actor" value={actor} options={actors} all="Anyone" onChange={setActor} />
        <Select label="Action" value={action} options={actions} all="Any action" onChange={setAction} />
        <Select label="Target type" value={type} options={types} all="Any target" onChange={setType} />
        <div className="m-audit__dates">
          <div className="m-audit__date">
            <span aria-hidden="true">From</span>
            <DatePicker
              className="-pill"
              label="From"
              value={from}
              min={first}
              max={to || last}
              optional
              placeholder="Any date"
              onChange={setFrom}
            />
          </div>
          <div className="m-audit__date">
            <span aria-hidden="true">To</span>
            <DatePicker
              className="-pill"
              label="To"
              value={to}
              min={from || first}
              max={last}
              optional
              placeholder="Any date"
              onChange={setTo}
            />
          </div>
        </div>
      </div>
      <div className="m-audit__meta">
        <p className="m-audit__count" aria-live="polite">
          {filtered
            ? rows.length + ' of ' + events.length + ' events'
            : events.length + (events.length === 1 ? ' event' : ' events')}
        </p>
        {filtered ? (
          <button type="button" className="a-link m-audit__clear" onClick={clear}>
            Clear filters
          </button>
        ) : null}
        <button
          type="button"
          className="a-button -secondary -sm m-audit__export"
          onClick={exportCsv}
          disabled={rows.length === 0}
        >
          <Icon name="i-download" />
          Export CSV
        </button>
      </div>
      {rows.length ? (
        <AuditTable events={rows} label="Audit log, newest first" />
      ) : (
        <div className="m-card m-audit__empty">
          <p>No events match these filters.</p>
          <button type="button" className="a-link" onClick={clear}>
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
