"use client";

import React, { useMemo, useState } from 'react';
import { useDeriv } from '@/components/deriv-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getContractYieldKey } from '@/lib/ratio-recovery';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Pencil,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function PayoutChecklistBar() {
  const {
    payoutChecklist,
    selectedSymbol,
    activeRobotId,
    strategyParams,
    getContractYield,
    setManualPayoutPercent,
    resetPayoutChecklistEntry,
    clearPayoutChecklist,
    syncDerivSettlements,
    isConnected,
  } = useDeriv();

  const [isExpanded, setIsExpanded] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editPercentVal, setEditPercentVal] = useState<string>('');

  const activeContracts = useMemo(() => {
    const items: Array<{ label: string; type: string; barrier?: number }> = [];

    if (activeRobotId === 'calculation_dex') {
      if (strategyParams.dexAnalysisMode === 'over_under') {
        const parsedB = parseInt(strategyParams.dexBarrier ?? '4', 10);
        const overB = Number.isNaN(parsedB) ? 4 : Math.max(0, Math.min(8, parsedB));
        const underB = 9 - overB;
        items.push({ label: `OVER ${overB}`, type: 'OVER', barrier: overB });
        items.push({ label: `UNDER ${underB}`, type: 'UNDER', barrier: underB });
      } else {
        items.push({ label: 'EVEN', type: 'EVEN' });
        items.push({ label: 'ODD', type: 'ODD' });
      }
    } else if (activeRobotId === 'digit_match') {
      const matchD = parseInt(strategyParams.matchDigit || '0', 10);
      items.push({ label: `MATCH ${Number.isNaN(matchD) ? 0 : matchD}`, type: 'MATCH', barrier: Number.isNaN(matchD) ? 0 : matchD });
    } else if (
      (activeRobotId === 'continuity' && strategyParams.continuityContract === 'even_odd') ||
      ((activeRobotId === 'ai_analyzer' || activeRobotId === 'ai_trade') && strategyParams.aiScannerMode === 'even_odd')
    ) {
      items.push({ label: 'EVEN', type: 'EVEN' });
      items.push({ label: 'ODD', type: 'ODD' });
    } else {
      const overB = parseInt((strategyParams.overBarrier || '4').split(',')[0].trim(), 10);
      const underB = parseInt((strategyParams.underBarrier || '5').split(',')[0].trim(), 10);
      const safeOver = Number.isNaN(overB) ? 4 : overB;
      const safeUnder = Number.isNaN(underB) ? 5 : underB;
      items.push({ label: `OVER ${safeOver}`, type: 'OVER', barrier: safeOver });
      items.push({ label: `UNDER ${safeUnder}`, type: 'UNDER', barrier: safeUnder });
    }

    return items.map((item) => {
      const key = `${selectedSymbol}_${getContractYieldKey(item.type, item.barrier)}`;
      const entry = payoutChecklist[key];
      const ratio = getContractYield(item.type, item.barrier);
      return {
        ...item,
        key,
        entry,
        ratio,
        percent: ratio * 100,
      };
    });
  }, [
    activeRobotId,
    selectedSymbol,
    strategyParams.dexAnalysisMode,
    strategyParams.dexBarrier,
    strategyParams.matchDigit,
    strategyParams.continuityContract,
    strategyParams.aiScannerMode,
    strategyParams.overBarrier,
    strategyParams.underBarrier,
    payoutChecklist,
    getContractYield,
  ]);

  const entries = useMemo(() => {
    return Object.values(payoutChecklist).sort((a, b) => {
      const aCurrent = a.symbol === selectedSymbol ? 1 : 0;
      const bCurrent = b.symbol === selectedSymbol ? 1 : 0;
      if (aCurrent !== bCurrent) return bCurrent - aCurrent;
      if (a.verified !== b.verified) return a.verified ? -1 : 1;
      return b.updatedAt - a.updatedAt;
    });
  }, [payoutChecklist, selectedSymbol]);

  const verifiedCount = entries.filter((e) => e.verified).length;
  const primaryVerified = activeContracts.find((c) => c.entry?.verified)?.entry || entries.find((e) => e.verified);

  const startEdit = (key: string, currentPercent: number) => {
    setEditingKey(key);
    setEditPercentVal(currentPercent.toFixed(2));
  };

  const commitEdit = (key: string) => {
    const parsed = parseFloat(editPercentVal);
    if (Number.isFinite(parsed) && parsed > 1 && parsed <= 1500) {
      setManualPayoutPercent(key, parsed);
    }
    setEditingKey(null);
  };

  const formatSourceLabel = (source: string) => {
    switch (source) {
      case 'deriv_settlement':
        return 'Deriv Settlement';
      case 'deriv_contract':
        return 'Deriv Contract';
      case 'deriv_balance':
        return 'Deriv Balance';
      case 'manual':
        return 'Manual Override';
      default:
        return 'Deriv Quote';
    }
  };

  return (
    <div
      className={cn(
        "bg-card border rounded-xl shadow-sm transition-colors overflow-hidden",
        verifiedCount > 0 ? "border-green-500/25" : "border-white/5"
      )}
    >
      <div className="px-3 py-2.5 md:px-5 md:py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={cn(
                "w-8 h-8 md:w-9 md:h-9 rounded-lg border flex items-center justify-center shrink-0",
                verifiedCount > 0
                  ? "bg-green-500/10 border-green-500/25 text-green-500"
                  : "bg-primary/10 border-primary/20 text-primary"
              )}
            >
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground leading-none">
                Deriv Payout Checklist · {selectedSymbol.replace('R_', 'VOL ')}
              </span>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                {activeContracts.map((c) => {
                  const isVerified = Boolean(c.entry?.verified);
                  return (
                    <span
                      key={c.key}
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-code font-black tabular-nums",
                        isVerified
                          ? "bg-green-500/10 border-green-500/30 text-green-400"
                          : "bg-white/5 border-white/10 text-foreground/85"
                      )}
                      title={
                        isVerified && c.entry
                          ? `Verified from Deriv (${c.entry.lastStake.toFixed(2)} → +${c.entry.lastSettlementProfit.toFixed(2)})`
                          : 'Live quote / calibrated default — locks automatically on first Deriv trade'
                      }
                    >
                      {isVerified ? (
                        <CheckCircle2 className="w-3 h-3 text-green-400 shrink-0" />
                      ) : (
                        <Clock className="w-3 h-3 text-amber-400 shrink-0" />
                      )}
                      <span>{c.label}: {c.percent.toFixed(2)}%</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {primaryVerified && (
            <>
              <div className="hidden sm:block h-8 w-px bg-white/10 shrink-0" aria-hidden="true" />
              <div className="hidden lg:flex flex-col min-w-0">
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground leading-none">
                  Last Verified Settlement ({primaryVerified.label})
                </span>
                <span className="text-xs font-code font-bold text-green-400 tabular-nums mt-1">
                  ${primaryVerified.lastStake.toFixed(2)} → +${primaryVerified.lastSettlementProfit.toFixed(2)} ({primaryVerified.payoutPercent.toFixed(2)}%)
                  {primaryVerified.settlementSynced ? ' · Parity Matched' : ''}
                </span>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={syncDerivSettlements}
            disabled={!isConnected}
            className="h-8 md:h-9 px-3 text-[10px] font-black uppercase tracking-wider border-white/10 bg-white/5 hover:bg-primary/15 hover:text-primary hover:border-primary/30"
          >
            <RefreshCw className="w-3 h-3 mr-1.5" />
            Sync Deriv
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="h-8 md:h-9 px-3 text-[10px] font-black uppercase tracking-wider border-white/10 bg-white/5 hover:bg-white/10"
          >
            <span>Checklist ({entries.length})</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5 ml-1.5" /> : <ChevronDown className="w-3.5 h-3.5 ml-1.5" />}
          </Button>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-white/5 bg-background/60 px-3 py-3 md:px-5 space-y-3 animate-in slide-in-from-top-1 duration-150">
          {entries.length === 0 ? (
            <div className="py-6 text-center text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              No contract payouts captured yet. Place a trade or click Sync Deriv to save exact settlement percentages.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                    <th className="py-2 pr-3">Contract</th>
                    <th className="py-2 px-3">Source</th>
                    <th className="py-2 px-3">Stake → Settlement</th>
                    <th className="py-2 px-3">Saved Payout %</th>
                    <th className="py-2 px-3">Deriv Parity</th>
                    <th className="py-2 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs font-code">
                  {entries.map((entry) => {
                    const isEditing = editingKey === entry.key;
                    const isActiveMkt = entry.symbol === selectedSymbol;
                    return (
                      <tr key={entry.key} className={cn("hover:bg-white/[0.03]", isActiveMkt && "bg-primary/[0.03]")}>
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {entry.verified ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            )}
                            <div>
                              <span className="font-black text-foreground">{entry.symbol.replace('R_', 'VOL ')}</span>
                              <span className="text-muted-foreground mx-1.5">·</span>
                              <span className="font-bold text-primary">{entry.label}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={cn(
                              "text-[10px] font-sans font-bold uppercase px-2 py-0.5 rounded border",
                              entry.verified
                                ? "bg-green-500/10 border-green-500/25 text-green-400"
                                : "bg-white/5 border-white/10 text-muted-foreground"
                            )}
                          >
                            {formatSourceLabel(entry.source)}
                            {entry.verifiedTradesCount > 0 ? ` (${entry.verifiedTradesCount})` : ''}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap tabular-nums">
                          <span className="text-foreground/85">${entry.lastStake.toFixed(2)}</span>
                          <span className="text-muted-foreground mx-1.5">→</span>
                          <span className="text-green-400 font-bold">+${entry.lastSettlementProfit.toFixed(2)}</span>
                          <span className="text-muted-foreground text-[10px] ml-1.5">
                            (Pay ${entry.lastSettlementPayout.toFixed(2)})
                          </span>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap tabular-nums">
                          {isEditing ? (
                            <div className="flex items-center gap-1">
                              <Input
                                type="number"
                                step="0.01"
                                min="2"
                                max="1500"
                                value={editPercentVal}
                                onChange={(e) => setEditPercentVal(e.target.value)}
                                className="h-7 w-20 text-xs font-code bg-background border-primary/40 px-2"
                              />
                              <button
                                type="button"
                                onClick={() => commitEdit(entry.key)}
                                aria-label="Save payout percentage"
                                className="p-1 rounded bg-green-500/20 text-green-400 hover:bg-green-500/30"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingKey(null)}
                                aria-label="Cancel editing payout percentage"
                                className="p-1 rounded bg-white/10 text-muted-foreground hover:text-foreground"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span className="font-black text-green-400">{entry.payoutPercent.toFixed(2)}%</span>
                              <button
                                type="button"
                                onClick={() => startEdit(entry.key, entry.payoutPercent)}
                                title="Adjust payout percentage manually"
                                aria-label={`Edit ${entry.label} payout percentage`}
                                className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-white/10"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {entry.settlementSynced ? (
                            <span className="text-[10px] font-sans font-black uppercase text-green-400">
                              Matched with Deriv
                            </span>
                          ) : entry.verified ? (
                            <span className="text-[10px] font-sans font-bold uppercase text-primary">
                              Locked for Contract
                            </span>
                          ) : (
                            <span className="text-[10px] font-sans font-bold uppercase text-amber-400">
                              Awaiting 1st Trade
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => resetPayoutChecklistEntry(entry.key)}
                            title="Reset and re-fetch Deriv quote"
                            aria-label={`Reset ${entry.label} payout entry`}
                            className="p-1 rounded text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
              First settled Deriv trade locks the contract&apos;s exact payout % across charts, Auto Martingale, Ratio Recovery, and settlements.
            </p>
            {entries.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearPayoutChecklist}
                className="h-7 px-2.5 text-[10px] font-black uppercase tracking-wider text-muted-foreground hover:text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="w-3 h-3 mr-1.5" />
                Clear Checklist
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
