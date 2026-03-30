import { formatDate } from "../lib/format";
import { translateEventType } from "../lib/labels";
import type { TrackingEvent } from "../lib/types";
import { StatusBadge } from "./status-badge";

export function DeliveryTimeline({ events }: { events: TrackingEvent[] }) {
  return (
    <div className="glass-panel rounded-[2rem] p-5">
      <div className="mb-4 text-lg font-semibold">Хүргэлтийн явц</div>
      <div className="space-y-4">
        {events.map((event) => (
          <div key={event.id} className="flex gap-4 rounded-2xl border border-slate-900/8 bg-white/80 p-4">
            <div className="mt-1 h-3 w-3 rounded-full bg-orange-500" />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="font-semibold text-slate-900">{translateEventType(event.eventType)}</div>
                {event.status ? <StatusBadge status={event.status} /> : null}
              </div>
              <div className="mt-1 text-sm text-slate-600">{event.message ?? "Нэмэлт тайлбар алга"}</div>
              <div className="mt-2 text-xs font-mono text-slate-400">{formatDate(event.createdAt)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
