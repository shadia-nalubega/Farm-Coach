import { MapPin, LocateFixed } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DISTRICTS, districtById } from "@/lib/data";
import { useLocalState } from "@/lib/storage";
export function LocationPicker() {
  const [district, setDistrict] = useLocalState("fc.district", "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function locate() {
    setBusy(true);
    setError("");
    if (!navigator.geolocation) {
      setBusy(false);
      setError("Location access is unavailable. Select your district.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const nearest = [...DISTRICTS].sort(
          (a, b) =>
            Math.hypot(a.lat - p.coords.latitude, a.lon - p.coords.longitude) -
            Math.hypot(b.lat - p.coords.latitude, b.lon - p.coords.longitude),
        )[0];
        if (
          nearest &&
          Math.hypot(nearest.lat - p.coords.latitude, nearest.lon - p.coords.longitude) < 1
        ) {
          setDistrict(nearest.id);
          setError("Approximate district selected. Please check or change it.");
        } else setError("Select your farming district manually.");
        setBusy(false);
      },
      () => {
        setError("Location was not shared. You can select your district instead.");
        setBusy(false);
      },
      { timeout: 10000, maximumAge: 300000 },
    );
  }
  return (
    <div className="border-b border-border bg-secondary/40">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6">
        <MapPin className="h-4 w-4 shrink-0 text-royal" />
        <span className="text-sm font-semibold text-primary">
          {districtById(district)?.name ?? "Location not set"}
        </span>
        <select
          aria-label="Preferred farming district"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          className="max-w-[min(11rem,45vw)] rounded-lg border border-input bg-card px-3 py-2 text-xs"
        >
          <option value="">Choose district</option>
          {DISTRICTS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <Button
          variant="ghost"
          size="sm"
          onClick={locate}
          disabled={busy}
          className="min-h-11 max-w-full px-2 sm:px-3"
        >
          <LocateFixed />
          {busy ? "Locating…" : "Use my location"}
        </Button>
        <p className="w-full text-xs text-muted-foreground sm:ml-auto sm:w-auto">
          District only, for local weather and farming advice.
        </p>
        {error && (
          <p role="status" className="w-full text-xs text-muted-foreground">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
