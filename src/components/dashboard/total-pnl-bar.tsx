"use client";

import React from 'react';
import { useDeriv } from '@/components/deriv-provider';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { TrendingUp, TrendingDown, RotateCcw, Layers, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';

export function TotalPnlBar() {
  const { totalPnlState, setTotalPnlEnabled, resetTotalPnl, authState } = useDeriv();
  const { isEnabled, totalPnl, sessionCount, tpHits, slHits } = totalPnlState;
  const currency = authState.currency || 'USD';
  const hasData = totalPnl !== 0 || sessionCount > 0;

  const isPositive = totalPnl > 0;
  const isNegative = totalPnl < 0;
  const formattedPnl = `${isPositive ? '+' : isNegative ? '-' : ''}$${Math.abs(totalPnl).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  return (
    <div
      className={cn(
        "bg-card border rounded-xl px-3 py-2.5 md:px-5 md:py-3 shadow-sm flex flex-wrap items-center justify-between gap-3 transition-colors",
        isEnabled ? "border-primary/25" : "border-white/5"
      )}
    >
      <div
        className={cn(
          "flex items-center gap-4 sm:gap-6 min-w-0 transition-opacity",
          !isEnabled && "opacity-50"
        )}
      >
        {/* Total PnL */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={cn(
              "w-8 h-8 md:w-9 md:h-9 rounded-lg border flex items-center justify-center shrink-0",
              isPositive
                ? "bg-green-500/10 border-green-500/20 text-green-500"
                : isNegative
                  ? "bg-red-500/10 border-red-500/20 text-red-500"
                  : "bg-white/5 border-white/10 text-muted-foreground"
            )}
          >
            {isPositive ? (
              <TrendingUp className="w-4 h-4" />
            ) : isNegative ? (
              <TrendingDown className="w-4 h-4" />
            ) : (
              <Wallet className="w-4 h-4" />
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground leading-none">
              Total PnL
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span
                className={cn(
                  "text-base md:text-lg font-code font-black tabular-nums leading-none",
                  isPositive ? "text-green-500" : isNegative ? "text-red-500" : "text-foreground"
                )}
              >
                {formattedPnl}
              </span>
              <span className="text-[9px] font-bold uppercase text-muted-foreground leading-none">
                {currency}
              </span>
            </div>
          </div>
        </div>

        <div className="h-8 w-px bg-white/10 shrink-0" aria-hidden="true" />

        {/* Session Counter */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 md:w-9 md:h-9 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground leading-none">
              Sessions
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-base md:text-lg font-code font-black tabular-nums leading-none text-foreground">
                {sessionCount}
              </span>
              {sessionCount > 0 && (
                <span className="text-[9px] font-code font-bold uppercase leading-none whitespace-nowrap">
                  <span className="text-green-500">{tpHits} TP</span>
                  <span className="text-muted-foreground mx-1">·</span>
                  <span className="text-red-500">{slHits} SL</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2 px-2.5 h-8 md:h-9 rounded-lg border border-white/10 bg-white/5">
          <Label
            htmlFor="total-pnl-toggle"
            className={cn(
              "text-[10px] font-black uppercase tracking-wider cursor-pointer select-none leading-none",
              isEnabled ? "text-primary" : "text-muted-foreground"
            )}
          >
            {isEnabled ? "Enabled" : "Disabled"}
          </Label>
          <Switch
            id="total-pnl-toggle"
            checked={isEnabled}
            onCheckedChange={setTotalPnlEnabled}
            aria-label="Enable or disable Total PnL auto-session tracking"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={resetTotalPnl}
          disabled={!hasData}
          aria-label="Reset Total PnL"
          className={cn(
            "h-8 md:h-9 px-3 text-[10px] font-black uppercase tracking-wider border-white/10 bg-white/5 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30 transition-colors shrink-0",
            !hasData && "opacity-40 cursor-not-allowed hover:bg-white/5 hover:text-foreground hover:border-white/10"
          )}
        >
          <RotateCcw className="w-3 h-3 mr-1.5" />
          Reset Total PnL
        </Button>
      </div>
    </div>
  );
}
