import React from 'react';
import { Check, XCircle, RotateCcw } from 'lucide-react';
import { TRACKING_STAGES, STATUS_CONFIG, formatDateTime } from '../../utils/constants';
import { useLanguage } from '../../context/LanguageContext';

export default function StatusTimeline({ currentStatus, statusHistory = [] }) {
  const { t } = useLanguage();
  const isRejected = currentStatus === 'Rejected';
  const isReopened = currentStatus === 'Reopened';

  const stageIndex = TRACKING_STAGES.indexOf(currentStatus);
  // If reopened, show up to In Progress/Assigned active or highlight reopened banner
  const activeIdx = stageIndex >= 0 ? stageIndex : isReopened ? 2 : 0;

  return (
    <div className="space-y-6">
      {/* Visual 5-Stage Progress Stepper */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/50">
        {isRejected && (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200">
            <XCircle className="h-5 w-5 shrink-0" />
            <span>This complaint has been closed/rejected. See remarks below for details.</span>
          </div>
        )}
        {isReopened && (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-purple-200 bg-purple-50 px-4 py-2.5 text-sm font-semibold text-purple-800 dark:border-purple-900 dark:bg-purple-950/60 dark:text-purple-200">
            <RotateCcw className="h-5 w-5 shrink-0" />
            <span>Reopened by citizen for further inspection and resolution.</span>
          </div>
        )}

        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-2">
          {TRACKING_STAGES.map((stage, idx) => {
            const completed = !isRejected && (idx < activeIdx || currentStatus === 'Resolved');
            const isCurrent = !isRejected && idx === activeIdx && currentStatus !== 'Resolved';
            const cfg = STATUS_CONFIG[stage];
            const Icon = cfg.icon;

            return (
              <div key={stage} className="relative flex sm:flex-col items-center gap-3 sm:gap-2 flex-1">
                {/* Connector line on desktop */}
                {idx < TRACKING_STAGES.length - 1 && (
                  <div
                    className={`hidden sm:block absolute top-5 left-1/2 w-full h-1 -z-0 ${
                      idx < activeIdx && !isRejected
                        ? 'bg-civic-500'
                        : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  />
                )}

                <div
                  className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all ${
                    completed
                      ? 'border-civic-600 bg-civic-600 text-white shadow-sm'
                      : isCurrent
                      ? 'border-navy-700 bg-white text-navy-800 ring-4 ring-navy-100 dark:bg-slate-900 dark:text-white dark:ring-navy-900'
                      : 'border-slate-300 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900'
                  }`}
                >
                  {completed ? <Check className="h-5 w-5" /> : <Icon className="h-4 w-4" />}
                </div>
                <div className="sm:text-center">
                  <p
                    className={`text-xs font-bold ${
                      completed || isCurrent
                        ? 'text-navy-900 dark:text-white'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {t(`statuses.${stage}`, stage)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Audit History */}
      <div>
        <h4 className="text-sm font-bold text-navy-800 dark:text-white mb-3">Complete Status History</h4>
        <div className="relative space-y-4 pl-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-700">
          {[...statusHistory].reverse().map((entry, idx) => {
            const cfg = STATUS_CONFIG[entry.status] || STATUS_CONFIG.Submitted;
            return (
              <div key={idx} className="relative">
                <span
                  className="absolute -left-[22px] top-1.5 h-3.5 w-3.5 rounded-full ring-4 ring-white dark:ring-slate-900"
                  style={{ backgroundColor: cfg.dot }}
                />
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/80">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-navy-800 dark:text-white">
                      {t(`statuses.${entry.status}`, entry.status)}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {formatDateTime(entry.timestamp)}
                    </span>
                  </div>
                  {entry.remark && (
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{entry.remark}</p>
                  )}
                  <p className="mt-1 text-[11px] font-medium text-slate-400">
                    Updated by: {entry.updatedByName || 'System'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
