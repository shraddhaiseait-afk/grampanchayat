import React from 'react';
import { STATUS_CONFIG, PRIORITY_CONFIG } from '../../utils/constants';
import { useLanguage } from '../../context/LanguageContext';

export function StatusBadge({ status }) {
  const { t } = useLanguage();
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Submitted;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.color}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{t(`statuses.${status}`, status)}</span>
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const { t } = useLanguage();
  const cls = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.Medium;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold ${cls}`}>
      {t(`priorities.${priority}`, priority)}
    </span>
  );
}
