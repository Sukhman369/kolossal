'use client';

import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Truck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface PincodeData {
  success: boolean;
  serviceable: boolean;
  pincode: string;
  city?: string;
  state?: string;
  branchName?: string;
  phoneNos?: string;
  deliveryAreas?: string[];
  estimatedDelivery?: string;
  message?: string;
}

/**
 * Calculates delivery date range skipping Sundays
 */
function calculateDeliveryDates(minDays: number = 2, maxDays: number = 4): string {
  const addBusinessDays = (startDate: Date, days: number): Date => {
    let count = 0;
    const cur = new Date(startDate);
    while (count < days) {
      cur.setDate(cur.getDate() + 1);
      // Skip Sundays (0)
      if (cur.getDay() !== 0) {
        count++;
      }
    }
    return cur;
  };

  const now = new Date();
  const start = addBusinessDays(now, minDays);
  const end = addBusinessDays(now, maxDays);

  const options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  };

  return `${start.toLocaleDateString('en-IN', options)} – ${end.toLocaleDateString('en-IN', options)}`;
}

export default function PincodeDeliveryChecker() {
  const [pincode, setPincode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<PincodeData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Restore remembered pincode from localStorage if available
  useEffect(() => {
    try {
      const savedPin = localStorage.getItem('bh_user_pincode');
      if (savedPin && /^\d{6}$/.test(savedPin)) {
        setPincode(savedPin);
        handleCheckPincode(savedPin);
      }
    } catch {
      // localStorage may be unavailable in private browsing
    }
  }, []);

  const handleCheckPincode = async (pinToCheck?: string) => {
    const targetPin = (pinToCheck || pincode).replace(/\D/g, '').slice(0, 6);

    if (targetPin.length !== 6) {
      setError('Please enter a valid 6-digit Indian PIN code.');
      setData(null);
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch(`/api/courier/pincode?pincode=${targetPin}`);
      const json: PincodeData = await res.json();

      if (json.success) {
        setData(json);
        try {
          localStorage.setItem('bh_user_pincode', targetPin);
        } catch {
          // Ignore storage quota error
        }
      } else {
        setError(json.message || 'Unable to verify postal code serviceability.');
        setData(null);
      }
    } catch (err) {
      setError('Courier verification service temporarily unavailable.');
      setData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCheckPincode();
    }
  };

  const handleReset = () => {
    setData(null);
    setError(null);
    setPincode('');
    try {
      localStorage.removeItem('bh_user_pincode');
    } catch {
      // Ignore
    }
  };

  const deliveryWindow = data?.serviceable
    ? calculateDeliveryDates(2, 4)
    : calculateDeliveryDates(4, 7);

  return (
    <div className="rounded-2xl border border-neutral-200/90 bg-neutral-50/60 p-4 sm:p-5 space-y-3.5 text-xs font-mono">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-neutral-900 font-semibold tracking-wider uppercase text-[11px]">
          <Truck className="w-4 h-4 text-[#580D1A]" />
          <span>Delivery & Serviceability Check</span>
        </div>
        {data && (
          <button
            type="button"
            onClick={handleReset}
            className="text-[10px] text-[#580D1A] uppercase tracking-wider hover:underline font-medium"
          >
            Change PIN
          </button>
        )}
      </div>

      {/* Input or Active State */}
      {!data ? (
        <div className="space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <MapPin className="w-3.5 h-3.5 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setPincode(val);
                  if (error) setError(null);
                  if (val.length === 6) {
                    handleCheckPincode(val);
                  }
                }}
                onKeyDown={handleKeyDown}
                placeholder="ENTER 6-DIGIT PIN CODE"
                className="w-full bg-white border border-neutral-300 pl-9 pr-3 py-2.5 rounded-xl text-xs font-mono tracking-wider text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#580D1A] transition-colors"
              />
            </div>
            <button
              type="button"
              disabled={isLoading || pincode.length !== 6}
              onClick={() => handleCheckPincode()}
              className="px-5 py-2.5 bg-[#580D1A] text-white rounded-xl font-semibold text-[11px] uppercase tracking-wider hover:bg-[#430913] transition-colors disabled:opacity-40 disabled:hover:bg-[#580D1A] flex items-center justify-center min-w-[76px]"
            >
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <span>Check</span>
              )}
            </button>
          </div>

          {error && (
            <p className="text-[11px] text-rose-600 flex items-center space-x-1.5 pt-0.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <p className="text-[10px] text-neutral-500 font-light">
            Enter your destination postal code to check instant courier routing & estimated delivery date.
          </p>
        </div>
      ) : (
        /* Result State */
        <div className="space-y-3 pt-1">
          {data.serviceable ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5 text-emerald-800 font-semibold text-[11px]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Express Direct Delivery Available</span>
                </div>
                <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold">
                  PIN {data.pincode}
                </span>
              </div>

              {/* Delivery Window Highlight */}
              <div className="bg-white rounded-xl border border-emerald-200/80 p-3 space-y-1 shadow-2xs">
                <div className="flex items-center justify-between text-neutral-900">
                  <span className="text-[10px] text-neutral-500 uppercase tracking-wider">
                    Expected Arrival
                  </span>
                  <span className="text-[10px] font-bold text-[#580D1A] uppercase tracking-wider">
                    2–4 Business Days
                  </span>
                </div>
                <div className="text-sm font-bold text-neutral-950">
                  {deliveryWindow}
                </div>
                <div className="text-[10px] text-neutral-600 pt-1 border-t border-neutral-100 flex flex-wrap gap-x-3 gap-y-0.5">
                  <span>
                    Carrier: <strong>Shree Tirupati Courier</strong>
                  </span>
                  {data.branchName && (
                    <span>
                      Hub: <strong>{data.branchName}</strong> ({data.city})
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5 text-amber-900 font-semibold text-[11px]">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Regional Delivery Zone</span>
                </div>
                <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 bg-amber-100 text-amber-800 rounded font-bold">
                  PIN {data.pincode}
                </span>
              </div>

              <div className="bg-white rounded-xl border border-amber-200/80 p-3 space-y-1 shadow-2xs">
                <div className="flex items-center justify-between text-neutral-900">
                  <span className="text-[10px] text-neutral-500 uppercase tracking-wider">
                    Expected Arrival
                  </span>
                  <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                    4–7 Business Days
                  </span>
                </div>
                <div className="text-sm font-bold text-neutral-950">
                  {deliveryWindow}
                </div>
                <p className="text-[10px] text-neutral-600 pt-1 border-t border-neutral-100">
                  Dispatched via <strong>India Post Speed Post / Regional Partner</strong>.
                </p>
              </div>
            </div>
          )}

          {/* Delivery Perks Grid */}
          <div className="grid grid-cols-2 gap-2 pt-1 text-[10px] text-neutral-600">
            <div className="flex items-center space-x-1.5">
              <Sparkles className="w-3 h-3 text-[#580D1A]" />
              <span>Free over ₹2,999</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <ShieldCheck className="w-3 h-3 text-[#580D1A]" />
              <span>100% Insured Transit</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

