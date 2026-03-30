export function LiveLocationMarker({
  label,
  latitude,
  longitude,
}: {
  label: string;
  latitude: number;
  longitude: number;
}) {
  return (
    <div className="rounded-2xl border border-slate-900/10 bg-white p-3 text-sm shadow-sm">
      <div className="font-semibold text-slate-900">{label}</div>
      <div className="mt-1 font-mono text-xs text-slate-500">
        {latitude.toFixed(5)}, {longitude.toFixed(5)}
      </div>
    </div>
  );
}
