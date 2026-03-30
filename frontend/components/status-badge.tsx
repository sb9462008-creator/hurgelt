import clsx from "clsx";

import { translateLabel } from "../lib/labels";
import type { DeliveryStatus, DriverStatus, OrderStatus } from "../lib/types";

const toneMap: Record<string, string> = {
  PENDING: "bg-slate-100 text-slate-700",
  ASSIGNED: "bg-amber-100 text-amber-700",
  ACCEPTED: "bg-orange-100 text-orange-700",
  PICKED_UP: "bg-sky-100 text-sky-700",
  IN_TRANSIT: "bg-indigo-100 text-indigo-700",
  NEAR_DESTINATION: "bg-fuchsia-100 text-fuchsia-700",
  DELIVERED: "bg-emerald-100 text-emerald-700",
  FAILED: "bg-rose-100 text-rose-700",
  RETURNED: "bg-zinc-200 text-zinc-700",
  CANCELLED: "bg-zinc-100 text-zinc-500",
  AVAILABLE: "bg-emerald-100 text-emerald-700",
  BUSY: "bg-amber-100 text-amber-700",
  OFFLINE: "bg-zinc-100 text-zinc-500",
  PLACED: "bg-slate-100 text-slate-700",
  PROCESSING: "bg-orange-100 text-orange-700",
  SHIPPED: "bg-indigo-100 text-indigo-700",
};

export function StatusBadge({ status }: { status: DeliveryStatus | DriverStatus | OrderStatus }) {
  return (
    <span
      className={clsx(
        "inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-wide",
        toneMap[status] ?? "bg-slate-100 text-slate-700",
      )}
    >
      {translateLabel(status)}
    </span>
  );
}
