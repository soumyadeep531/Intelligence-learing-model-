import React from 'react';
import { Bookmark, ArrowUpRight } from 'lucide-react';
import ProgressRing from '../../components/common/ProgressRing';

const TopicOverviewCard = ({
  topicData,
  subjectData,
  masteryPercentage = 0,
  onOpenDrawer
}) => {
  if (!topicData) return null;

  const currentPercentage = Math.min(100, Math.max(0, Math.round(masteryPercentage)));

  const getStatus = (pct) => {
    if (pct >= 80) return { label: 'Mastered', color: 'var(--success)', bg: 'rgba(22, 163, 74, 0.1)' };
    if (pct >= 40) return { label: 'In Progress', color: 'var(--accent)', bg: 'rgba(79, 70, 229, 0.1)' };
    if (pct > 0) return { label: 'Started', color: '#D97706', bg: 'rgba(217, 119, 6, 0.1)' };
    return { label: 'Not started', color: 'var(--muted)', bg: 'var(--surface)' };
  };

  const status = getStatus(currentPercentage);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Title & Description */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[12px] font-medium text-[var(--accent)] flex items-center gap-1">
              <Bookmark size={13} />
              {subjectData?.name || 'Subject Topic'}
            </span>
            <span
              className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
              style={{ backgroundColor: status.bg, color: status.color }}
            >
              {status.label}
            </span>
          </div>

          <h2 className="text-[18px] sm:text-[20px] font-bold text-[var(--text)] tracking-tight">
            {topicData.name}
          </h2>

          <p className="text-[13px] text-[var(--muted)] leading-relaxed max-w-2xl">
            {topicData.summary || topicData.description}
          </p>
        </div>

        {/* Right: Mastery Ring & Reference Button */}
        <div className="flex items-center gap-3.5 self-start sm:self-center border-t sm:border-t-0 pt-3 sm:pt-0 border-[var(--border)]">
          <div className="flex items-center gap-2.5">
            <ProgressRing
              progress={currentPercentage}
              size={48}
              strokeWidth={4.5}
              showText={true}
              color="var(--accent)"
            />
            <div className="text-left">
              <span className="text-[11px] font-medium text-[var(--muted)] block">
                Mastery progress
              </span>
              <span className="text-[13px] font-semibold text-[var(--text)] block tabular-nums">
                {currentPercentage}% completed
              </span>
            </div>
          </div>

          {onOpenDrawer && (
            <button
              onClick={onOpenDrawer}
              className="btn btn-secondary text-[12px] h-9 px-3 flex items-center gap-1.5"
              title="Open reference formulas and takeaways"
            >
              <span>Reference</span>
              <ArrowUpRight size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopicOverviewCard;
