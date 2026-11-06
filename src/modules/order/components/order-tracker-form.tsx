"use client"

import React, { useState } from "react"
import {
  Truck,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  AlertCircle,
  Copy,
  Check,
  FileText,
  X,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
} from "lucide-react"

interface TirupatiEvent {
  id: string
  opType: string
  date: string
  time: string
  description: string
  receiver?: string
  hasPOD: boolean
  imageId?: string
}

interface TirupatiTrackData {
  awbNo: string
  bookingDate?: string
  bookingTime?: string
  origin: string
  destination: string
  consignee?: string
  currentStatus: string
  statusCategory: "DELIVERED" | "OUT_FOR_DELIVERY" | "IN_TRANSIT" | "RETURN" | "PENDING"
  events: TirupatiEvent[]
  lastLocation?: {
    branchName: string
    address: string
    contactNo: string
  }
  podImageId?: string
}

export default function OrderTrackerForm() {
  const [query, setQuery] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<TirupatiTrackData | null>(null)
  const [copied, setCopied] = useState(false)

  // Proof of delivery image viewer state
  const [podLoading, setPodLoading] = useState(false)
  const [podImage, setPodImage] = useState<string | null>(null)
  const [showPodModal, setShowPodModal] = useState(false)

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanQuery = query.trim()
    if (!cleanQuery) return

    setIsLoading(true)
    setError(null)
    setData(null)
    setPodImage(null)

    try {
      const isNumericAWB = /^\d{8,16}$/.test(cleanQuery.replace(/\D/g, ""))
      const param = isNumericAWB ? `awb=${encodeURIComponent(cleanQuery)}` : `orderId=${encodeURIComponent(cleanQuery)}`

      const res = await fetch(`/api/courier/track?${param}`)
      const json = await res.json()

      if (!res.ok || !json.success) {
        throw new Error(json.error || "No shipment records found for this reference.")
      }

      setData(json.data)
    } catch (err: any) {
      setError(err.message || "Failed to reach tracking radar. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopyAWB = () => {
    if (!data?.awbNo) return
    navigator.clipboard.writeText(data.awbNo)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleFetchPOD = async (imageId: string) => {
    setPodLoading(true)
    setShowPodModal(true)
    try {
      const res = await fetch(`/api/courier/track?podImageId=${encodeURIComponent(imageId)}`)
      const json = await res.json()
      if (json.success && json.imageData) {
        setPodImage(`data:image/jpeg;base64,${json.imageData}`)
      } else {
        setPodImage(null)
      }
    } catch (err) {
      console.error("POD Fetch Error:", err)
      setPodImage(null)
    } finally {
      setPodLoading(false)
    }
  }

  const getStatusBadge = (category: TirupatiTrackData["statusCategory"]) => {
    switch (category) {
      case "DELIVERED":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            DELIVERED
          </span>
        )
      case "OUT_FOR_DELIVERY":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-blue-100 text-blue-800 border border-blue-300 animate-pulse">
            <Truck className="w-3.5 h-3.5 text-blue-600" />
            OUT FOR DELIVERY
          </span>
        )
      case "RETURN":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-rose-100 text-rose-800 border border-rose-300">
            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
            RETURN TO ORIGIN
          </span>
        )
      case "IN_TRANSIT":
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-amber-100 text-amber-900 border border-amber-300">
            <Clock className="w-3.5 h-3.5 text-amber-700" />
            IN TRANSIT
          </span>
        )
    }
  }

  return (
    <div className="space-y-10 sm:space-y-14 max-w-4xl mx-auto">
      {/* ── Search Input Card ── */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl p-6 sm:p-10 shadow-lg space-y-6">
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#580D1A]/10 text-[#580D1A] text-[10px] font-mono uppercase tracking-[0.2em] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>SHREE TIRUPATI EXPRESS RADAR</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950">
            Track Consignment
          </h2>
          <p className="text-xs sm:text-sm font-mono text-neutral-500 max-w-lg mx-auto">
            Enter your 10–12 digit Shree Tirupati AWB Number or your Beyond Humans Order Reference.
          </p>
        </div>

        <form onSubmit={handleTrack} className="space-y-4 max-w-xl mx-auto">
          <div className="relative">
            <input
              type="text"
              required
              placeholder="ENTER AWB NO (e.g. 123456789012) OR ORDER REF"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-5 pr-12 py-4 bg-neutral-50 border border-neutral-300 rounded-xl text-xs sm:text-sm font-mono tracking-wider text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#580D1A] focus:ring-1 focus:ring-[#580D1A] transition-all shadow-xs"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2.5 bg-[#580D1A] text-white rounded-lg text-xs font-mono uppercase tracking-wider font-semibold hover:bg-[#3F0712] transition-colors disabled:opacity-60 flex items-center gap-1.5 cursor-pointer"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Search className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Track</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 px-1">
            <span>Official Carrier: Shree Tirupati Courier Services Pvt Ltd</span>
            <span className="hidden sm:inline">24/7 Transit Sync</span>
          </div>
        </form>

        {/* Error Notification */}
        {error && (
          <div className="p-4 rounded-xl border border-rose-300 bg-rose-50 text-rose-800 text-xs font-mono flex items-start gap-3 shadow-xs max-w-xl mx-auto">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600 mt-0.5" />
            <div>
              <span className="font-bold block">Consignment Not Found</span>
              <span>{error}</span>
            </div>
          </div>
        )}
      </div>

      {/* ── Active Tracking Result Display ── */}
      {data && (
        <div className="space-y-8 animate-in fade-in-50 duration-500">
          {/* Summary Header Card */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white border border-neutral-200 shadow-lg space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/80 pb-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 font-semibold">
                    AWB NUMBER
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-base sm:text-lg font-mono font-bold text-neutral-950">
                      {data.awbNo}
                    </span>
                    <button
                      onClick={handleCopyAWB}
                      className="p-1 text-neutral-400 hover:text-neutral-900 transition-colors"
                      title="Copy AWB Number"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
                {data.consignee && (
                  <p className="text-xs font-mono text-neutral-600">
                    Consignee: <strong className="text-neutral-900">{data.consignee}</strong>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                {getStatusBadge(data.statusCategory)}
                {data.podImageId && (
                  <button
                    onClick={() => handleFetchPOD(data.podImageId!)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-[#580D1A] text-white hover:bg-[#3F0712] transition-colors shadow-xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View POD Proof</span>
                  </button>
                )}
              </div>
            </div>

            {/* Route & Latest Update Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs font-mono">
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/70 space-y-1">
                <span className="text-[10px] uppercase text-neutral-500 font-semibold block">
                  Transit Path
                </span>
                <div className="flex items-center gap-2 text-neutral-900 font-bold">
                  <span>{data.origin || "Origin Hub"}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                  <span>{data.destination || "Destination Hub"}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/70 space-y-1 md:col-span-2">
                <span className="text-[10px] uppercase text-neutral-500 font-semibold block">
                  Current Milestone Status
                </span>
                <p className="text-neutral-900 font-semibold truncate">
                  {data.currentStatus}
                </p>
              </div>
            </div>
          </div>

          {/* ── Chronological Milestone Timeline ── */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white border border-neutral-200 shadow-lg space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-neutral-950 border-b border-neutral-200/80 pb-4">
              Chain of Custody & Movement History ({data.events.length} Events)
            </h3>

            {data.events.length > 0 ? (
              <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-2.5 sm:before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-neutral-200">
                {data.events.map((evt, idx) => {
                  const isLatest = idx === 0
                  const isDelivered = evt.opType.toUpperCase() === "DRS" || evt.description.toUpperCase().includes("DELIVERED")

                  return (
                    <div key={evt.id} className="relative group">
                      {/* Node Bullet */}
                      <div
                        className={`absolute -left-6 sm:-left-8 top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center bg-white ${
                          isDelivered
                            ? "border-emerald-600 text-emerald-600"
                            : isLatest
                            ? "border-[#580D1A] text-[#580D1A]"
                            : "border-neutral-300 text-neutral-400"
                        }`}
                      >
                        {isDelivered ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <div
                            className={`w-1.5 h-1.5 rounded-full ${
                              isLatest ? "bg-[#580D1A]" : "bg-neutral-300"
                            }`}
                          />
                        )}
                      </div>

                      {/* Event Card */}
                      <div className="p-4 rounded-xl bg-neutral-50/70 border border-neutral-200/80 space-y-1.5 hover:border-neutral-300 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] font-mono">
                          <span
                            className={`font-bold uppercase tracking-wider ${
                              isDelivered
                                ? "text-emerald-700"
                                : isLatest
                                ? "text-[#580D1A]"
                                : "text-neutral-800"
                            }`}
                          >
                            {evt.opType} &bull; {evt.description}
                          </span>
                          <span className="text-neutral-500 whitespace-nowrap">
                            {evt.date} &bull; {evt.time}
                          </span>
                        </div>

                        {evt.receiver && (
                          <p className="text-[11px] font-mono text-neutral-600">
                            Receiver: <strong className="text-neutral-900">{evt.receiver}</strong>
                          </p>
                        )}

                        {evt.hasPOD && evt.imageId && (
                          <button
                            onClick={() => handleFetchPOD(evt.imageId!)}
                            className="inline-flex items-center gap-1 text-[10px] font-mono text-[#580D1A] hover:underline font-semibold pt-1 cursor-pointer"
                          >
                            <FileText className="w-3 h-3" />
                            <span>View Scanned Proof of Delivery</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-xs font-mono text-neutral-500 py-4 text-center">
                Consignment booked. Awaiting first transit hub in-scan.
              </p>
            )}
          </div>

          {/* ── Serving Branch Contact Card ── */}
          {data.lastLocation && (
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-neutral-200 shadow-lg space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-neutral-950 border-b border-neutral-200/80 pb-4">
                Destination Delivery Hub
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-mono">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#580D1A] flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold text-neutral-900 block">
                      {data.lastLocation.branchName}
                    </span>
                    <p className="text-neutral-600 leading-relaxed">
                      {data.lastLocation.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#580D1A] flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold text-neutral-900 block">
                      Branch Contact Numbers
                    </span>
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      {data.lastLocation.contactNo
                        .split(",")
                        .map((num) => num.trim())
                        .filter((num) => num.length > 5)
                        .map((phone, i) => (
                          <a
                            key={i}
                            href={`tel:${phone}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-semibold transition-colors"
                          >
                            <span>{phone}</span>
                            <ExternalLink className="w-3 h-3 text-neutral-400" />
                          </a>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── POD Signature Image Modal ── */}
      {showPodModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <span className="text-xs font-mono uppercase tracking-wider font-bold text-neutral-950 flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#580D1A]" />
                <span>Proof of Delivery Receipt</span>
              </span>
              <button
                onClick={() => setShowPodModal(false)}
                className="p-1 rounded-md text-neutral-400 hover:text-neutral-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="min-h-64 flex items-center justify-center bg-neutral-100 rounded-xl overflow-hidden border border-neutral-200">
              {podLoading ? (
                <div className="flex flex-col items-center gap-2 text-xs font-mono text-neutral-500">
                  <div className="w-6 h-6 border-2 border-[#580D1A] border-t-transparent rounded-full animate-spin" />
                  <span>Fetching digital delivery proof...</span>
                </div>
              ) : podImage ? (
                <img
                  src={podImage}
                  alt="Delivery Proof"
                  className="max-h-96 w-auto object-contain mx-auto"
                />
              ) : (
                <p className="text-xs font-mono text-neutral-500 text-center p-4">
                  POD scan image is currently being processed by the destination hub.
                </p>
              )}
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setShowPodModal(false)}
                className="px-6 py-2.5 bg-neutral-900 text-white rounded-xl text-xs font-mono uppercase tracking-wider font-semibold hover:bg-neutral-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
