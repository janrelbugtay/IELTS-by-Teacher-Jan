import React from 'react';
import { Anchor, ArrowLeft, CheckCircle2, Ship, Ticket, X } from 'lucide-react';
import {
  FISHING_ISLANDS,
  ISLAND_BOAT_THEMES,
  type FishingZoneId,
  type IslandId
} from '../utils/eraverseIslands';

interface EraIslandPortModalProps {
  isOpen: boolean;
  onClose: () => void;
  eraDollars: number;
  isAdmin?: boolean;
  activeFishingZone: FishingZoneId;
  purchasedBoatTicket: IslandId | null;
  isBoatSailing: boolean;
  onBuyBoatTicket: (islandId: IslandId) => void;
  onBoardBoatToIsland: (islandId: IslandId) => void;
  onReturnToMainlandPort: () => void;
}

export const EraIslandPortModal: React.FC<EraIslandPortModalProps> = ({
  isOpen,
  onClose,
  eraDollars,
  isAdmin = false,
  activeFishingZone,
  purchasedBoatTicket,
  isBoatSailing,
  onBuyBoatTicket,
  onBoardBoatToIsland,
  onReturnToMainlandPort
}) => {
  if (!isOpen) return null;

  const formattedDollars =
    eraDollars >= 90000000 ? '$∞' : `$${eraDollars.toLocaleString()}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200/80 overflow-hidden">
        {/* Single-Row Header */}
        <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 px-4 sm:px-5 py-3.5 text-white flex items-center justify-between gap-2 shrink-0 border-b border-sky-400/20">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center shrink-0">
              <Anchor className="w-4 h-4 text-sky-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold tracking-tight leading-tight truncate">
                Port Attendant Sam
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="bg-emerald-500/15 border border-emerald-400/25 text-emerald-200 rounded-lg px-2.5 py-1 text-xs font-extrabold tabular-nums whitespace-nowrap">
              {formattedDollars}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
          {activeFishingZone !== 'beach' && (
            <div className="px-3.5 py-2.5 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ArrowLeft className="w-4 h-4 text-slate-600 shrink-0" />
                <span className="text-xs font-bold text-slate-800 truncate">
                  Mainland Port
                </span>
              </div>
              <button
                type="button"
                disabled={isBoatSailing}
                onClick={() => {
                  onClose();
                  onReturnToMainlandPort();
                }}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Return Boat (Free)
              </button>
            </div>
          )}

          {purchasedBoatTicket && activeFishingZone === 'beach' && (
            <div className="px-3.5 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold min-w-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate">
                  Gate open for {FISHING_ISLANDS.find((i) => i.id === purchasedBoatTicket)?.name}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-extrabold text-emerald-700 hover:text-emerald-900 cursor-pointer whitespace-nowrap shrink-0"
              >
                Walk to Boat →
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5">
            {FISHING_ISLANDS.map((island) => {
              const theme = ISLAND_BOAT_THEMES[island.id];
              const isHere = activeFishingZone === island.id;
              const hasTicket = purchasedBoatTicket === island.id;
              const canAfford = isAdmin || eraDollars >= island.ticketPrice;
              const fishRange =
                island.id === 'coral_cove'
                  ? 'Up to $10 fish'
                  : island.id === 'emerald_atoll'
                  ? 'Up to $50 fish · Rare'
                  : 'Up to $100 fish · Rare';

              return (
                <div
                  key={island.id}
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    isHere
                      ? 'bg-emerald-50/70 border-emerald-400'
                      : hasTicket
                      ? 'bg-sky-50/70 border-sky-400'
                      : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 border border-black/5"
                      style={{ backgroundColor: `${island.accentHex}1A` }}
                    >
                      {island.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                          {island.name}
                        </span>
                        {island.rareTag && (
                          <span className="px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase tracking-wide">
                            {island.rareTag}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mt-0.5 flex-wrap">
                        <span
                          className={`inline-block w-2.5 h-2.5 rounded-full border ${theme.swatchClass}`}
                        />
                        <span>{theme.label}</span>
                        <span>·</span>
                        <span>{fishRange}</span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isHere ? (
                      <span className="inline-flex items-center px-3 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold whitespace-nowrap">
                        Here Now
                      </span>
                    ) : hasTicket ? (
                      <button
                        type="button"
                        disabled={isBoatSailing}
                        onClick={() => {
                          onClose();
                          onBoardBoatToIsland(island.id);
                        }}
                        className="px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-colors whitespace-nowrap bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                      >
                        <Ship className="w-3.5 h-3.5" />
                        <span>Board Boat</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford || isBoatSailing}
                        onClick={() => onBuyBoatTicket(island.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                          canAfford
                            ? 'bg-slate-900 hover:bg-teal-700 text-white cursor-pointer'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        <span>
                          {canAfford ? `Pay $${island.ticketPrice}` : `Need $${island.ticketPrice}`}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EraIslandPortModal;
