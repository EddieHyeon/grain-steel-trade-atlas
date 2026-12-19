import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { BarChart3, Factory, FileText, Flag, Gauge, Globe2, Layers, LayoutDashboard, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useGoes, useRefresh } from "@/lib/goes/use-goes";
import { useLaminations, useRefreshLaminations } from "@/lib/laminations/use-laminations";
import { useSwissGoes } from "@/lib/swiss/use-swiss";
import { useSerbiaGoes, useSyncSerbia } from "@/lib/serbia/use-serbia";
import { useTurkeyGoes, useSyncTurkey } from "@/lib/turkey/use-turkey";
import { useSwissLaminations } from "@/lib/swiss-laminations/use-swiss-laminations";
import { useTurkeyLaminations, useSyncTurkeyLaminations } from "@/lib/turkey-laminations/use-turkey-laminations";
import { laminationCnLabel, type LaminationCnFilter } from "@/lib/laminations/constants";
import { monthLong, type CnFilter } from "@/lib/goes/engine";
import { fmtDate } from "@/lib/goes/format";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const NAV = [
  { to: "/", label: "GOES Overview", icon: LayoutDashboard },
  { to: "/origins", label: "EU GOES Imports by Origin", icon: Globe2 },
  { to: "/china", label: "China Destination Analysis", icon: BarChart3 },
  { to: "/italy", label: "Italy Import Analysis", icon: Flag },
  { to: "/country", label: "GOES Country Detail", icon: Factory },
  { to: "/swiss-country", label: "CH GOES Imports by Origin", icon: Factory },
  { to: "/serbia-country", label: "Serbia GOES Imports by Origin", icon: Factory },
  { to: "/turkey-country", label: "Türkiye GOES Imports by Origin", icon: Factory },
  { to: "/laminations-overview", label: "Laminations & Cores Overview", icon: LayoutDashboard },
  { to: "/laminations", label: "EU Laminations and Cores Imports by Origin", icon: Layers },
  { to: "/laminations-country", label: "Laminations & Cores Country Detail", icon: Factory },
  { to: "/turkey-laminations-country", label: "Türkiye Laminations & Cores Country Detail", icon: Factory },
  { to: "/swiss-laminations-country", label: "Swiss Laminations & Cores Country Detail", icon: Factory },
  { to: "/japan-export-overview", label: "Japan Export Overview", icon: LayoutDashboard },
  { to: "/china-export-overview", label: "China Export Overview", icon: LayoutDashboard },
  { to: "/china-laminations-overview", label: "China Laminations & Cores Export Overview", icon: LayoutDashboard },
  { to: "/quota", label: "Quota Utilization", icon: Gauge },
  { to: "/validation", label: "Data Validation", icon: ShieldCheck },
  { to: "/report", label: "Monthly Report Generator", icon: FileText },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isExport = ["/japan-export-overview", "/china-export-overview", "/china-laminations-overview"].includes(pathname);
  const isQuota = pathname === "/quota";
  const isSwiss = pathname === "/swiss-country";
  const isSwissLaminations = pathname === "/swiss-laminations-country";
  const isSerbia = pathname === "/serbia-country";
  const isTurkeyLaminations = pathname === "/turkey-laminations-country";
  const isTurkey = pathname === "/turkey-country";
  const isLaminations =
    pathname === "/laminations" || pathname === "/laminations-overview" || pathname === "/laminations-country";
  const { data, end, filters } = useGoes();
  const { refresh, busy } = useRefresh();
  const lam = useLaminations(isLaminations);
  const lamRefresh = useRefreshLaminations();
  const swiss = useSwissGoes(isSwiss);
  const swissLam = useSwissLaminations(isSwissLaminations);
  const serbia = useSerbiaGoes(isSerbia);
  const serbiaSync = useSyncSerbia();
  const turkey = useTurkeyGoes(isTurkey);
  const turkeySync = useSyncTurkey();
  const turkeyLam = useTurkeyLaminations(isTurkeyLaminations);
  const turkeyLamSync = useSyncTurkeyLaminations();
  const activeData = isSwissLaminations ? swissLam.data : isTurkeyLaminations ? turkeyLam.data : isTurkey ? turkey.data : isSerbia ? serbia.data : isSwiss ? swiss.data : isLaminations ? lam.data : data;
  const activeEnd = isSwissLaminations ? swissLam.end : isTurkeyLaminations ? turkeyLam.end : isTurkey ? turkey.end : isSerbia ? serbia.end : isSwiss ? swiss.end : isLaminations ? lam.end : end;
  const activeBusy = isSwissLaminations ? false : isTurkeyLaminations ? turkeyLamSync.busy : isTurkey ? turkeySync.busy : isSerbia ? serbiaSync.busy : isLaminations ? lamRefresh.busy : busy;
  const months = activeData ? [...activeData.periods].reverse() : [];
  return (
    <div className="flex min-h-screen bg-muted/40">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:flex">
        <div className="border-b border-sidebar-border px-5 py-5">
          <div className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-70">
            {isExport ? "Japan Customs · China Customs" : isQuota ? "European Commission TARIC" : isSwiss || isSwissLaminations ? "Swiss Customs (BAZG)" : isSerbia ? "UN Comtrade · Serbia (RZS)" : isTurkeyLaminations ? "TÜİK · Detailed Foreign Trade" : isTurkey ? "UN Comtrade · Türkiye (TÜİK)" : "Eurostat Comext"}
          </div>
          <div className="mt-1 text-lg font-semibold leading-tight">EU GOES Import Intelligence</div>
        </div>
        <nav className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-3">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} activeOptions={{ exact: to === "/" }}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm opacity-80 hover:bg-sidebar-accent hover:opacity-100"
              activeProps={{ className: "bg-sidebar-accent !opacity-100 font-medium" }}>
              <Icon className="h-4 w-4 shrink-0" /> {label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-sidebar-border p-4 text-[11px] leading-relaxed opacity-70">
          {isExport ? (<>Exports only · tonnes and USD<br />Copied export intelligence</>) : isQuota ? (
            <>Official tariff quota balances<br />GOES · Laminations &amp; Cores</>
          ) : isSwissLaminations ? (
            <>Swiss-Impex · Imports into CH<br />Swiss tariff 8504.9000</>
          ) : isSwiss ? (
            <>Swiss-Impex · Imports into CH<br />HS 7225.11 + 7226.11</>
          ) : isSerbia ? (
            <>UN Comtrade · Imports into RS<br />HS 7225.11 + 7226.11</>
          ) : isTurkeyLaminations ? (
            <>TÜİK · Imports into TR<br />CN 85049013 + 85049017</>
          ) : isTurkey ? (
            <>UN Comtrade · Imports into TR<br />HS 7225.11 + 7226.11</>
          ) : isLaminations ? (
            <>Imports only · {laminationCnLabel(filters.lamCn)}<br />Dataset DS-045409</>
          ) : (
            <>Imports only · CN 72251100 + 72261100<br />Dataset DS-045409</>
          )}
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b bg-background/95 px-6 py-3 backdrop-blur">
          <nav className="flex w-full gap-2 overflow-x-auto lg:hidden">
            {NAV.map(({ to, label }) => <Link key={to} to={to} className="whitespace-nowrap text-xs text-muted-foreground" activeProps={{ className: "text-primary font-medium" }}>{label}</Link>)}
          </nav>
          {isExport ? <div className="text-sm font-medium">Export Intelligence · tonnes and USD · filters below</div> : isQuota ? <div className="text-sm font-medium">EU Tariff Quota Monitor</div> : <>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Reporting month</span>
            <Select value={activeEnd ?? ""} onValueChange={(v) => filters.setMonth(v)}>
              <SelectTrigger className="h-8 w-36"><SelectValue placeholder="Loading…" /></SelectTrigger>
              <SelectContent>{months.map((m) => <SelectItem key={m} value={m}>{monthLong(m)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">{isSwissLaminations ? "Swiss tariff" : "CN code"}</span>
            {isSwissLaminations ? (
              <span className="font-medium">8504.9000 (85049013 + 85049017 not split)</span>
            ) : (isTurkeyLaminations || isLaminations) ? (
              <Select value={filters.lamCn} onValueChange={(v) => filters.setLamCn(v as LaminationCnFilter)}>
                <SelectTrigger className="h-8 w-64"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="85049013">85049013 (Laminations &amp; Cores)</SelectItem>
                  <SelectItem value="85049017">85049017 (Transformer Parts)</SelectItem>
                  <SelectItem value="ALL">Both codes combined</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <Select value={filters.cn} onValueChange={(v) => filters.setCn(v as CnFilter)}>
                <SelectTrigger className="h-8 w-52"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Both codes combined</SelectItem>
                  <SelectItem value="72251100">72251100 (≥ 600 mm)</SelectItem>
                  <SelectItem value="72261100">72261100 (&lt; 600 mm)</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
          <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
            {isSwiss || isSwissLaminations ? (
              activeData && <span>Swiss-Impex (BAZG) update {fmtDate(activeData.eurostatUpdated)}</span>
            ) : isSerbia ? (
              <>
                {activeData && <span>UN Comtrade (RS) update {fmtDate(activeData.eurostatUpdated)}</span>}
                <Button size="sm" variant="outline" disabled={activeBusy} onClick={async () => {
                  try {
                    const res = await serbiaSync.sync();
                    if (res.rateLimited) {
                      toast.warning(res.syncedPeriods.length > 0
                        ? `Synced ${res.syncedPeriods.join(", ")} (${res.rowsUpserted} rows) before UN Comtrade hourly quota paused remaining months.`
                        : "UN Comtrade hourly public call quota reached — please retry shortly.");
                    } else if (res.syncedPeriods.length === 0) {
                      toast.success(`Serbia UN Comtrade data is up to date – latest month ${monthLong(res.dataset.latestPeriod)}`);
                    } else {
                      const more = res.remainingMissing > 0 ? ` · ${res.remainingMissing} more month(s) available` : "";
                      toast.success(`Synced ${res.syncedPeriods.join(", ")} (${res.rowsUpserted} rows)${more}`);
                    }
                  } catch (e) { toast.error(`Sync failed: ${(e as Error).message}`); }
                }}>
                  <RefreshCw className={`mr-1 h-3.5 w-3.5 ${activeBusy ? "animate-spin" : ""}`} /> Sync UN Comtrade
                </Button>
              </>
            ) : isTurkeyLaminations ? (
              <><span>TÜİK update 30 Nov 2026 · verified export</span><Button size="sm" variant="outline" disabled={activeBusy} onClick={async () => { await turkeyLamSync.sync(); toast.success("Verified TÜİK snapshot reloaded. New releases require a new official export."); }}><RefreshCw className="mr-1 h-3.5 w-3.5" /> Reload TÜİK data</Button></>
            ) : isTurkey ? (
              <>
                {activeData && <span>UN Comtrade (TR) update {fmtDate(activeData.eurostatUpdated)}</span>}
                <Button size="sm" variant="outline" disabled={activeBusy} onClick={async () => {
                  try {
                    const res = await turkeySync.sync();
                    if (res.rateLimited) {
                      toast.warning(res.syncedPeriods.length > 0
                        ? `Synced ${res.syncedPeriods.join(", ")} (${res.rowsUpserted} rows) before UN Comtrade hourly quota paused remaining months.`
                        : "UN Comtrade hourly public call quota reached — please retry shortly.");
                    } else if (res.syncedPeriods.length === 0) {
                      toast.success(`Türkiye UN Comtrade data is up to date – latest month ${monthLong(res.dataset.latestPeriod)}`);
                    } else {
                      const more = res.remainingMissing > 0 ? ` · ${res.remainingMissing} more month(s) available` : "";
                      toast.success(`Synced ${res.syncedPeriods.join(", ")} (${res.rowsUpserted} rows)${more}`);
                    }
                  } catch (e) { toast.error(`Sync failed: ${(e as Error).message}`); }
                }}>
                  <RefreshCw className={`mr-1 h-3.5 w-3.5 ${activeBusy ? "animate-spin" : ""}`} /> Sync UN Comtrade
                </Button>
              </>
            ) : (
              <>
                {activeData && <span>Eurostat update {fmtDate(activeData.eurostatUpdated)} · extracted {fmtDate(activeData.extractedAt)}</span>}
                <Button size="sm" variant="outline" disabled={activeBusy} onClick={async () => {
              try {
                if (isLaminations) {
                  const dataset = await lamRefresh.refresh();
                  toast.success(`CN 85049013 & 85049017 Eurostat data refreshed – latest month ${monthLong(dataset.latestPeriod)}`);
                } else {
                  const { dataset, revisionsCount } = await refresh();
                  const revNote = revisionsCount > 0 ? ` · ${revisionsCount} historical revision${revisionsCount === 1 ? "" : "s"} logged` : "";
                  toast.success(`Eurostat data saved – latest month ${monthLong(dataset.latestPeriod)}${revNote}`);
                }
              } catch (e) { toast.error(`Refresh failed: ${(e as Error).message}`); }
            }}>
              <RefreshCw className={`mr-1 h-3.5 w-3.5 ${activeBusy ? "animate-spin" : ""}`} /> Refresh Eurostat Data
            </Button>
              </>
            )}
          </div>
          </>}
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
