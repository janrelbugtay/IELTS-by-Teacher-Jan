import React, { useState, useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  FLYERS_PAPER_META,
  FLYERS_PAPER_ORDER,
  type FlyersPaperKey,
  rawScoreToFlyersShields,
  getMarksToNextShield,
  getPaperDescriptor,
} from '../utils/flyersShields';
import { CambridgeShieldRow } from './CambridgeShieldEmblem';

interface FlyersShieldCalculatorProps {
  initialPaper?: FlyersPaperKey;
  hideTabs?: boolean;
  hideHeader?: boolean;
  isVi?: boolean;
  onScoreChange?: (result: {
    paper: FlyersPaperKey;
    rawScore: number;
    maxScore: number;
    shields: number;
  }) => void;
}

export const FlyersShieldCalculator: React.FC<FlyersShieldCalculatorProps> = ({
  initialPaper = 'readingWriting',
  hideTabs = false,
  hideHeader = false,
  isVi = false,
  onScoreChange,
}) => {
  const [paper, setPaper] = useState<FlyersPaperKey>(initialPaper);
  const [rwScore, setRwScore] = useState<number>(36);
  const [listeningScore, setListeningScore] = useState<number>(18);
  const [speakingVocab, setSpeakingVocab] = useState<number>(4);
  const [speakingPron, setSpeakingPron] = useState<number>(4);
  const [speakingInter, setSpeakingInter] = useState<number>(4);

  useEffect(() => {
    setPaper(initialPaper);
  }, [initialPaper]);

  const speakingTotal = speakingVocab + speakingPron + speakingInter;
  const activeMeta = FLYERS_PAPER_META[paper];
  const activeRaw =
    paper === 'readingWriting'
      ? rwScore
      : paper === 'listening'
      ? listeningScore
      : speakingTotal;

  const activeShields = rawScoreToFlyersShields(paper, activeRaw);
  const nextInfo = getMarksToNextShield(paper, activeRaw);
  const descriptor = getPaperDescriptor(paper, activeShields, isVi);

  useEffect(() => {
    if (onScoreChange) {
      onScoreChange({
        paper,
        rawScore: activeRaw,
        maxScore: activeMeta.maxScore,
        shields: activeShields,
      });
    }
  }, [paper, activeRaw, activeMeta.maxScore, activeShields]);

  const handleReset = () => {
    if (paper === 'readingWriting') setRwScore(36);
    else if (paper === 'listening') setListeningScore(18);
    else {
      setSpeakingVocab(4);
      setSpeakingPron(4);
      setSpeakingInter(4);
    }
  };

  return (
    <div className="space-y-5">
      {!hideHeader && (
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              {isVi ? 'Công cụ quy đổi khiên Cambridge Flyers' : 'Flyers Shield Calculator'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isVi
                ? 'Nhập điểm bài làm để xem số khiên Cambridge tương ứng theo từng kỹ năng.'
                : 'Adjust raw marks to preview earned Cambridge shields and A2 descriptors.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            title={isVi ? 'Đặt lại' : 'Reset marks'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isVi ? 'Đặt lại' : 'Reset'}</span>
          </button>
        </div>
      )}

      {!hideTabs && (
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80 overflow-x-auto">
          {FLYERS_PAPER_ORDER.map((key) => {
            const m = FLYERS_PAPER_META[key];
            const active = paper === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPaper(key)}
                className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#005587] shadow-2xs border border-slate-200/70'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isVi ? m.labelVi : m.labelEn}
              </button>
            );
          })}
        </div>
      )}

      {/* Score Input Controls */}
      {paper === 'speaking' ? (
        <div className="space-y-3.5">
          {[
            {
              label: isVi ? 'Từ vựng & Ngữ pháp' : 'Vocabulary & Grammar',
              value: speakingVocab,
              setter: setSpeakingVocab,
            },
            {
              label: isVi ? 'Phát âm' : 'Pronunciation',
              value: speakingPron,
              setter: setSpeakingPron,
            },
            {
              label: isVi ? 'Tương tác' : 'Interaction',
              value: speakingInter,
              setter: setSpeakingInter,
            },
          ].map((crit) => (
            <div key={crit.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">{crit.label}</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {crit.value} / 5
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {[0, 1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => crit.setter(n)}
                    className={`py-2 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer border ${
                      crit.value === n
                        ? 'bg-[#005587] text-white border-[#005587]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor={`flyers-calc-${paper}`}
              className="text-xs font-semibold text-slate-700"
            >
              {isVi ? `Điểm thô ${activeMeta.labelVi}` : `${activeMeta.labelEn} Raw Marks`}
            </label>
            <div className="flex items-center gap-1.5 font-mono tabular-nums">
              <input
                id={`flyers-calc-num-${paper}`}
                type="number"
                min={0}
                max={activeMeta.maxScore}
                value={activeRaw}
                onChange={(e) => {
                  const val = Math.max(
                    0,
                    Math.min(activeMeta.maxScore, Number(e.target.value) || 0)
                  );
                  if (paper === 'readingWriting') setRwScore(val);
                  else setListeningScore(val);
                }}
                className="w-16 px-2 py-1 text-right text-sm font-bold text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005587]"
              />
              <span className="text-xs font-semibold text-slate-500">
                / {activeMeta.maxScore}
              </span>
            </div>
          </div>

          <input
            id={`flyers-calc-${paper}`}
            type="range"
            min={0}
            max={activeMeta.maxScore}
            value={activeRaw}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (paper === 'readingWriting') setRwScore(val);
              else setListeningScore(val);
            }}
            className="w-full accent-[#005587] cursor-pointer"
          />

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
            <span>0</span>
            {activeMeta.thresholds.map((t, idx) => (
              <span
                key={idx}
                className={activeRaw >= t ? 'text-[#005587] font-semibold' : ''}
              >
                {t} ({idx + 1}s)
              </span>
            ))}
            <span>{activeMeta.maxScore}</span>
          </div>
        </div>
      )}

      {/* Live Shield Preview Output */}
      <div className="pt-4 border-t border-slate-200/80 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-500">
              {isVi ? 'Số khiên quy đổi' : 'Calculated Cambridge Shields'}
            </div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                {activeShields} / 5
              </span>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                · {activeRaw} / {activeMeta.maxScore} {isVi ? 'điểm' : 'marks'}
              </span>
            </div>
          </div>
          <CambridgeShieldRow
            count={activeShields}
            size={34}
            label={isVi ? activeMeta.labelVi : activeMeta.labelEn}
          />
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">{descriptor}</p>

        {nextInfo.nextTargetMarks !== null ? (
          <p className="text-xs font-medium text-[#005587] tabular-nums">
            {isVi
              ? `Cần thêm ${nextInfo.marksNeeded} điểm (đạt ${nextInfo.nextTargetMarks}/${activeMeta.maxScore}) để lên ${activeShields + 1} khiên.`
              : `Need ${nextInfo.marksNeeded} more mark${nextInfo.marksNeeded === 1 ? '' : 's'} (${nextInfo.nextTargetMarks}/${activeMeta.maxScore}) to reach ${activeShields + 1} shields.`}
          </p>
        ) : (
          <p className="text-xs font-semibold text-emerald-700">
            {isVi
              ? 'Đạt tối đa 5/5 khiên Cambridge Flyers cho kỹ năng này.'
              : 'Maximum 5/5 Cambridge Flyers shields achieved for this paper.'}
          </p>
        )}
      </div>
    </div>
  );
};
