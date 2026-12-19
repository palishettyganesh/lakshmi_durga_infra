import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Bell,
  Menu,
  Plus,
  Search,
  X,
  Download,
  LayoutDashboard,
  Users,
  FolderOpen,
  Palette,
  FileText,
  Calendar,
  Image,
  Settings,
  Boxes,
  Check,
  LogOut,
} from "lucide-react";
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Button } from "@/components/ui/button";
import {
  adminModules,
  titleCase,
  services,
  images,
  evaluationCategories,
  company,
  type AdminModule,
} from "@/lib/platform/data";
import { sampleRecords, quotationTotal, money, type BusinessRecord } from "@/lib/platform/api";
import { ServicesEditor } from "./services-editor";
import { ProductsEditor } from "./products-editor";
import { CompanySectionsEditor } from "./company-sections-editor";
import { Brand } from "@/components/site/layout";
import { SettingsManager } from "./settings-manager";
import { ManagedImage } from "@/components/site/managed-image";
import { getAdminSession, signInAdmin, signOutAdmin } from "@/lib/platform/admin-auth";
import {
  deleteMedia,
  readMediaEditor,
  updateMedia,
  uploadMedia,
  type MediaItem,
} from "@/lib/platform/media";
const iconFor = (s: string) =>
  s === "dashboard"
    ? LayoutDashboard
    : s === "projects"
      ? FolderOpen
      : s === "designs"
        ? Palette
        : s === "quotations"
          ? FileText
          : s === "appointments"
            ? Calendar
            : s === "gallery"
              ? Image
              : s === "settings"
                ? Settings
                : s === "services"
                  ? Boxes
                  : Users;
export function AdminLogin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (getAdminSession()) navigate({ to: "/admin/dashboard", replace: true });
  }, [navigate]);
  return (
    <div className="login-page">
      <div className="login-image">
        <ManagedImage source={images.living} alt="Illustrative living room" />
        <div className="absolute z-10 bottom-16 left-16 text-hero-foreground">
          <h2 className="text-5xl">
            Beautiful spaces.
            <br />
            Thoughtful business.
          </h2>
        </div>
      </div>
      <div className="login-content">
        <div>
          <Link to="/">
            <Brand />
          </Link>
          <div className="eyebrow text-primary mt-12">Studio administration</div>
          <h1>Welcome to your workspace.</h1>
          <p className="text-muted-foreground text-xs leading-6">
            Sign in with the administrator email and password configured for the studio.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              setError(null);
              setLoading(true);
              try {
                await signInAdmin(
                  String(form.get("email") ?? ""),
                  String(form.get("password") ?? ""),
                );
                navigate({ to: "/admin/dashboard" });
              } catch (reason) {
                setError(
                  reason instanceof Error ? reason.message : "Unable to sign in. Please try again.",
                );
              } finally {
                setLoading(false);
              }
            }}
          >
            <label className="field">
              Email address
              <input
                required
                name="email"
                type="email"
                autoComplete="username"
                placeholder="admin@company.com"
              />
            </label>
            <label className="field mt-4">
              Password
              <input
                required
                name="password"
                type="password"
                minLength={8}
                autoComplete="current-password"
              />
            </label>
            {error && (
              <p className="text-sm text-destructive mt-4" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" variant="hero" className="w-full" disabled={loading}>
              {loading ? "Signing in…" : "Sign in to workspace"}
              <ArrowUpRight />
            </Button>
          </form>
          <Link to="/" className="text-link mt-6">
            Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}
export function AdminLayout({ module, children }: { module: AdminModule; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [notifications, setNotifications] = useState(false);
  return (
    <div className={`admin-shell ${collapsed ? "admin-collapsed mobile-admin-open" : ""}`}>
      <aside className="admin-sidebar">
        <Link to="/">
          <Brand />
        </Link>
        <p className="text-[9px] uppercase text-bronze px-3 mb-4">Studio workspace</p>
        <nav className="admin-nav" aria-label="Administration navigation">
          {adminModules.map((m) => {
            const Icon = iconFor(m);
            return (
              <Link key={m} to={`/admin/${m}`} className={module === m ? "active" : ""}>
                <Icon size={15} />
                <span>{m === "services" ? "Services & Products" : titleCase(m)}</span>
              </Link>
            );
          })}
          <button
            type="button"
            className="w-full flex items-center gap-3 px-3 py-2 text-left"
            onClick={async () => {
              await signOutAdmin();
              window.location.assign("/admin/login");
            }}
          >
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="admin-topbar">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle sidebar"
              onClick={() => setCollapsed(!collapsed)}
            >
              <Menu />
            </Button>
            <span className="text-xs text-muted-foreground">
              Workspace / <span className="text-foreground">{titleCase(module)}</span>
            </span>
          </div>
          <div className="flex items-center gap-3 relative">
            <Button
              variant="ghost"
              size="icon"
              aria-label="View notifications"
              onClick={() => setNotifications(!notifications)}
            >
              <Bell />
            </Button>
            <span className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs text-primary">
              LD
            </span>
            <span className="text-xs">Demo owner</span>
            {notifications && (
              <div className="absolute z-40 top-12 right-0 w-64 bg-card border p-5">
                <strong className="text-xs">Notifications</strong>
                <p className="text-xs text-muted-foreground mt-3">
                  No live notifications. Integrations are not connected.
                </p>
                <Link to="/admin/integrations" className="text-link">
                  View integrations
                </Link>
              </div>
            )}
          </div>
        </header>
        <div className="demo-banner">
          Demonstration workspace · Changes last only while this page stays open · No real
          authentication
        </div>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
const metrics = [
  ["Total enquiries", "24"],
  ["Active leads", "12"],
  ["Active projects", "8"],
  ["Pending quotations", "5"],
];
export function Dashboard() {
  const chart = [
    { month: "Jul", enquiries: 8 },
    { month: "Aug", enquiries: 13 },
    { month: "Sep", enquiries: 11 },
    { month: "Oct", enquiries: 18 },
    { month: "Nov", enquiries: 20 },
    { month: "Dec", enquiries: 24 },
  ];
  return (
    <>
      <div className="metric-grid">
        {metrics.map(([label, n]) => (
          <div className="metric-card" key={label}>
            <div className="flex justify-between">
              <span className="label">{label}</span>
              <ArrowUpRight className="text-primary" size={17} />
            </div>
            <div className="value">{n}</div>
            <span className="text-[10px] text-muted-foreground">Sample data</span>
          </div>
        ))}
      </div>
      <div className="chart-grid">
        <div className="chart-panel">
          <h3>
            Monthly enquiries{" "}
            <span className="text-muted-foreground font-normal">· demonstration</span>
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chart}>
              <XAxis dataKey="month" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="enquiries" fill="var(--primary)" radius={[3, 3, 0, 0]} barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-panel">
          <h3>Project overview · demonstration</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={[
                  { name: "Design", value: 3 },
                  { name: "Execution", value: 3 },
                  { name: "Approval", value: 2 },
                ]}
                dataKey="value"
                innerRadius={50}
                outerRadius={75}
              >
                {["var(--primary)", "var(--success)", "var(--secondary)"].map((c) => (
                  <Cell key={c} fill={c} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 text-[10px] text-muted-foreground">
            <span>Design 3</span>
            <span>Execution 3</span>
            <span>Approval 2</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-7">
        {[
          ["Upcoming appointments", "3"],
          ["Completed projects", "6"],
          ["New enquiries", "7"],
        ].map(([l, v]) => (
          <div className="border-b pb-4" key={l}>
            <span className="text-xs text-muted-foreground">{l}</span>
            <p className="text-2xl mt-2">{v}</p>
          </div>
        ))}
      </div>
      <h3 className="font-sans text-sm mb-5">
        Recent customer enquiries{" "}
        <span className="text-muted-foreground font-normal">· sample</span>
      </h3>
      <RecordTable module="enquiries" />
    </>
  );
}
function statuses(module: string) {
  return module === "projects"
    ? ["Planning", "Design", "Approval", "Quotation", "Execution", "Completed", "On Hold"]
    : module === "appointments"
      ? ["Requested", "Confirmed", "Rescheduled", "Completed", "Cancelled"]
      : module === "designs"
        ? ["Draft", "In Review", "Customer Feedback", "Revision Required", "Approved", "Archived"]
        : module === "quotations"
          ? ["Draft", "Sent", "Accepted", "Rejected"]
          : ["New", "Contacted", "Qualified", "Converted", "Closed", "Spam"];
}
export function RecordTable({ module }: { module: string }) {
  const [rows, setRows] = useState(
    sampleRecords.map((r, i) => ({
      ...r,
      status:
        module === "enquiries" || module === "customers"
          ? r.status
          : (statuses(module)[i % statuses(module).length] ?? "Draft"),
    })),
  );
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<BusinessRecord | null>(null);
  const [sort, setSort] = useState(false);
  const [page, setPage] = useState(0);
  const [notice, setNotice] = useState("");
  const shown = rows
    .filter(
      (r) =>
        `${r.name} ${r.service} ${r.id}`.toLowerCase().includes(search.toLowerCase()) &&
        (filter === "All" || r.status === filter),
    )
    .sort((a, b) => (sort ? a.name.localeCompare(b.name) : b.date.localeCompare(a.date)));
  function save(r: BusinessRecord) {
    setRows((old) =>
      old.some((x) => x.id === r.id) ? old.map((x) => (x.id === r.id ? r : x)) : [r, ...old],
    );
    setSelected(null);
    setNotice("Updated in this demonstration only.");
  }
  return (
    <>
      <div className="filter-row no-print">
        <input
          className="search-input max-w-72"
          aria-label={`Search ${module}`}
          placeholder={`Search ${module}…`}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
        />
        <select
          className="search-input max-w-44"
          aria-label="Filter by status"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(0);
          }}
        >
          <option>All</option>
          {statuses(module).map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <Button variant="outline" size="sm" onClick={() => setSort(!sort)}>
          Sort by {sort ? "date" : "name"}
        </Button>
        <Button
          size="sm"
          className="ml-auto"
          onClick={() =>
            setSelected({
              id: `DEMO-${Date.now()}`,
              name: "",
              service: services[0]?.name ?? "",
              status: statuses(module)[0] ?? "New",
              date: new Date().toISOString().slice(0, 10),
              assignee: "Demo owner",
              notes: "",
            })
          }
        >
          <Plus />
          Add {module === "customers" ? "customer" : "record"}
        </Button>
      </div>
      {notice && (
        <p className="text-success text-xs mb-4" role="status">
          {notice}
        </p>
      )}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Reference</th>
              <th>Customer</th>
              <th>Service</th>
              <th>Status</th>
              <th>Date</th>
              <th>Assigned to</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {shown.slice(page * 5, page * 5 + 5).map((r) => (
              <tr key={r.id}>
                <td className="text-primary">{r.id}</td>
                <td>{r.name}</td>
                <td>{r.service}</td>
                <td>
                  <span className={`status-badge status-${r.status.toLowerCase()}`}>
                    {r.status}
                  </span>
                </td>
                <td>{r.date}</td>
                <td>{r.assignee}</td>
                <td>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`View ${r.name}`}
                    onClick={() => setSelected(r)}
                  >
                    <ArrowUpRight />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && (
          <div className="empty-state">
            <Search className="mx-auto" />
            <h2>No matching records</h2>
            <p>Try another search or status.</p>
          </div>
        )}
      </div>
      <div className="flex justify-between items-center mt-4 text-xs text-muted-foreground">
        <span>{shown.length} demonstration records</span>
        <div className="flex gap-3">
          <Button variant="ghost" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={(page + 1) * 5 >= shown.length}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
      {selected && (
        <div className="drawer-backdrop">
          <div className="drawer" role="dialog" aria-modal="true" aria-label="Record details">
            <Button
              variant="ghost"
              size="icon"
              className="float-right"
              aria-label="Close details"
              onClick={() => setSelected(null)}
            >
              <X />
            </Button>
            <h2>{selected.name || "New record"}</h2>
            <p className="text-primary text-xs">{selected.id} · Demonstration</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save(selected);
              }}
            >
              <label className="field">
                Customer name
                <input
                  autoFocus
                  required
                  value={selected.name}
                  onChange={(e) => setSelected({ ...selected, name: e.target.value })}
                />
              </label>
              <label className="field">
                Service
                <select
                  value={selected.service}
                  onChange={(e) => setSelected({ ...selected, service: e.target.value })}
                >
                  {services.map((s) => (
                    <option key={s.slug}>{s.name}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                Status
                <select
                  value={selected.status}
                  onChange={(e) => setSelected({ ...selected, status: e.target.value })}
                >
                  {statuses(module).map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                Assigned employee
                <input
                  value={selected.assignee}
                  onChange={(e) => setSelected({ ...selected, assignee: e.target.value })}
                />
              </label>
              <label className="field">
                Follow-up / target date
                <input
                  type="date"
                  value={selected.date}
                  onChange={(e) => setSelected({ ...selected, date: e.target.value })}
                />
              </label>
              <label className="field">
                Internal notes
                <textarea
                  value={selected.notes}
                  onChange={(e) => setSelected({ ...selected, notes: e.target.value })}
                />
              </label>
              <div className="flex gap-3">
                <Button type="submit">
                  <Check />
                  Save changes
                </Button>
                {module === "enquiries" && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      save({ ...selected, status: "Converted" });
                      setNotice(
                        "Enquiry marked converted in demo. No lead was stored permanently.",
                      );
                    }}
                  >
                    Convert to lead
                  </Button>
                )}
                <Button
                  variant="destructive"
                  onClick={() => {
                    if (confirm("Delete this demonstration record?")) {
                      setRows(rows.filter((r) => r.id !== selected.id));
                      setSelected(null);
                    }
                  }}
                >
                  Delete
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
function LeadBoard() {
  const [rows, setRows] = useState(sampleRecords);
  return (
    <div className="kanban">
      {["New", "Contacted", "Qualified", "Converted"].map((status) => (
        <section className="kanban-col" key={status}>
          <h3>
            {status}{" "}
            <span className="text-muted-foreground">
              {rows.filter((r) => r.status === status).length}
            </span>
          </h3>
          {rows
            .filter((r) => r.status === status)
            .map((r) => (
              <article className="lead-card" key={r.id}>
                <strong className="text-xs">{r.name}</strong>
                <p>{r.service}</p>
                <p className="mt-3">Follow up: {r.date}</p>
                <label className="field mt-3">
                  Pipeline stage
                  <select
                    value={r.status}
                    onChange={(e) =>
                      setRows(
                        rows.map((x) => (x.id === r.id ? { ...x, status: e.target.value } : x)),
                      )
                    }
                  >
                    {["New", "Contacted", "Qualified", "Converted"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </article>
            ))}
        </section>
      ))}
    </div>
  );
}
function QuotationBuilder() {
  const [lines, setLines] = useState([{ description: "", quantity: 1, rate: 0, labour: 0 }]);
  const [extra, setExtra] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [status, setStatus] = useState("Draft");
  const [notice, setNotice] = useState("");
  const totals = quotationTotal(lines, extra, discount, tax);
  return (
    <div>
      <div className="form-grid mb-7">
        <label className="field">
          Quotation number
          <input defaultValue="DEMO-QT-001" />
        </label>
        <label className="field">
          Customer
          <input placeholder="Customer name" />
        </label>
        <label className="field">
          Project reference
          <input placeholder="Approved project scope" />
        </label>
        <label className="field">
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {["Draft", "Sent", "Accepted", "Rejected", "Revised"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Material / service</th>
              <th>Quantity</th>
              <th>Unit</th>
              <th>Unit rate (₹)</th>
              <th>Labour (₹)</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i}>
                <td>
                  <input
                    className="search-input"
                    aria-label={`Line ${i + 1} description`}
                    placeholder="Material description"
                    value={l.description}
                    onChange={(e) =>
                      setLines(
                        lines.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)),
                      )
                    }
                  />
                </td>
                <td>
                  <input
                    className="search-input w-20"
                    type="number"
                    min="0"
                    aria-label={`Line ${i + 1} quantity`}
                    value={l.quantity}
                    onChange={(e) =>
                      setLines(
                        lines.map((x, j) =>
                          j === i ? { ...x, quantity: Number(e.target.value) } : x,
                        ),
                      )
                    }
                  />
                </td>
                <td>
                  <select className="search-input" aria-label={`Line ${i + 1} unit`}>
                    <option>sq ft</option>
                    <option>unit</option>
                    <option>running ft</option>
                  </select>
                </td>
                <td>
                  <input
                    className="search-input w-28"
                    type="number"
                    min="0"
                    aria-label={`Line ${i + 1} rate`}
                    value={l.rate}
                    onChange={(e) =>
                      setLines(
                        lines.map((x, j) => (j === i ? { ...x, rate: Number(e.target.value) } : x)),
                      )
                    }
                  />
                </td>
                <td>
                  <input
                    className="search-input w-28"
                    type="number"
                    min="0"
                    aria-label={`Line ${i + 1} labour`}
                    value={l.labour}
                    onChange={(e) =>
                      setLines(
                        lines.map((x, j) =>
                          j === i ? { ...x, labour: Number(e.target.value) } : x,
                        ),
                      )
                    }
                  />
                </td>
                <td>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Remove line ${i + 1}`}
                    onClick={() => {
                      if (confirm("Remove quotation line?"))
                        setLines(lines.filter((_, j) => j !== i));
                    }}
                  >
                    <X />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button
        variant="outline"
        className="mt-4 no-print"
        onClick={() => setLines([...lines, { description: "", quantity: 1, rate: 0, labour: 0 }])}
      >
        <Plus />
        Add line
      </Button>
      <div className="form-grid my-7">
        <label className="field">
          Additional charges (₹)
          <input
            type="number"
            min="0"
            value={extra}
            onChange={(e) => setExtra(Number(e.target.value))}
          />
        </label>
        <label className="field">
          Discount (₹)
          <input
            type="number"
            min="0"
            value={discount}
            onChange={(e) => setDiscount(Number(e.target.value))}
          />
        </label>
        <label className="field">
          Tax (%) — configure after confirmation
          <input
            type="number"
            min="0"
            value={tax}
            onChange={(e) => setTax(Number(e.target.value))}
          />
        </label>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">
            Subtotal {money(totals.subtotal)} · Tax {money(totals.tax)}
          </p>
          <h2 className="text-4xl mt-3">{money(totals.total)}</h2>
        </div>
        <label className="field span-all">
          Notes & terms
          <textarea placeholder="Enter the agreed company terms" />
        </label>
      </div>
      <div className="flex gap-3 no-print">
        <Button
          onClick={() => setNotice("Draft prepared in this page only. Not permanently saved.")}
        >
          Save draft
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          <FileText />
          Print preview
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setStatus("Sent");
            setNotice("Marked as sent in the demonstration. No quotation was delivered.");
          }}
        >
          Mark sent
        </Button>
      </div>
      {notice && (
        <p role="status" className="mt-5 text-xs text-success">
          {notice}
        </p>
      )}
      <p className="sample-note mt-5">
        Prices and tax start at zero; enter company-confirmed values. Demonstration quotation only.
      </p>
    </div>
  );
}
function DesignsWorkspace() {
  const [version, setVersion] = useState(1);
  const [status, setStatus] = useState("Draft");
  const [scene, setScene] = useState("");
  const [notice, setNotice] = useState("");
  return (
    <>
      <div className="form-grid">
        <label className="field">
          Design title
          <input defaultValue="Living room concept — sample" />
        </label>
        <label className="field">
          Customer / project
          <input defaultValue="Demo customer / DEMO-PR-001" />
        </label>
        <label className="field">
          Assigned designer
          <input defaultValue="Demo designer" />
        </label>
        <label className="field">
          Room type
          <select>
            <option>Living Room</option>
            <option>Bedroom</option>
            <option>Kitchen</option>
          </select>
        </label>
        <label className="field">
          Published Spline URL
          <input
            type="url"
            value={scene}
            onChange={(e) => setScene(e.target.value)}
            placeholder="https://my.spline.design/…"
          />
        </label>
        <label className="field">
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {statuses("designs")
              .filter((s) => s !== "Approved")
              .map((s) => (
                <option key={s}>{s}</option>
              ))}
          </select>
        </label>
        <label className="field span-all">
          Design brief & measurements
          <textarea placeholder="Requirements, dimensions, materials and constraints" />
        </label>
        <label className="field span-all">
          Rendered images / floor plans
          <input type="file" multiple accept="image/*,.pdf" />
          <span className="sample-note">Selected files are not uploaded or stored.</span>
        </label>
      </div>
      <div className="flex gap-3 mt-5">
        <Button onClick={() => setNotice("Design prepared in demonstration only.")}>
          <Check />
          Save demonstration
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setVersion(version + 1);
            setStatus("Draft");
            setNotice("New demonstration version created.");
          }}
        >
          <Plus />
          Create version {version + 1}
        </Button>
        <Button asChild variant="outline">
          <Link to="/my-projects">Customer review preview</Link>
        </Button>
      </div>
      {notice && <p className="text-success text-xs mt-4">{notice}</p>}
      <div className="detail-grid">
        <div>
          <h2>Design evaluation</h2>
          <p className="sample-note mb-5">
            Requires human review. No engineering, structural or electrical certification is
            implied.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Evaluation category</th>
                  <th>Review result</th>
                </tr>
              </thead>
              <tbody>
                {evaluationCategories.map((c) => (
                  <tr key={c}>
                    <td>{c}</td>
                    <td>
                      <select className="search-input" aria-label={`Evaluation: ${c}`}>
                        <option>Not Reviewed</option>
                        <option>Pass</option>
                        <option>Needs Revision</option>
                        <option>Requires Professional Verification</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <label className="field mt-5">
            Evaluator comments
            <textarea />
          </label>
          <label className="field mt-5">
            Evaluation date
            <input type="date" />
          </label>
        </div>
        <aside>
          <h2>Version history</h2>
          {Array.from({ length: version }, (_, i) => (
            <div className="timeline-row" key={i}>
              <span className="status-badge">v{i + 1}</span>
              <div>
                <strong className="text-xs">
                  {i === version - 1 ? status : "Previous concept"}
                </strong>
                <p className="sample-note">Demonstration version</p>
              </div>
            </div>
          ))}
          <h2 className="mt-6">Designer notes</h2>
          <label className="field">
            <textarea placeholder="Revision notes, material references and customer feedback" />
          </label>
          <p className="sample-note mt-4">
            Only explicit customer review can approve a version. Opening a preview never approves
            it.
          </p>
        </aside>
      </div>
    </>
  );
}
function MediaManager() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [sectionFilter, setSectionFilter] = useState("all");
  const mediaSections = [
    "hero",
    "about",
    "services",
    "products",
    "gallery",
    "projects",
    "location",
    "company",
    "clients",
    "comparison",
  ];
  const refresh = async () => {
    try {
      setItems(await readMediaEditor());
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not load media.");
    }
  };
  useEffect(() => {
    void refresh();
  }, []);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      await uploadMedia(new FormData(event.currentTarget));
      event.currentTarget.reset();
      await refresh();
      setNotice("Image uploaded and published to Cloudinary.");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };
  const visibleItems =
    sectionFilter === "all" ? items : items.filter((item) => item.section === sectionFilter);
  return (
    <>
      <form className="form-grid mb-8" onSubmit={submit}>
        <label className="field">
          Section{" "}
          <select name="section" defaultValue="gallery">
            <option>hero</option>
            <option>about</option>
            <option>services</option>
            <option>products</option>
            <option>gallery</option>
            <option>projects</option>
            <option>location</option>
            <option>company</option>
            <option>clients</option>
            <option>comparison</option>
          </select>
        </label>
        <label className="field">
          Slot key (optional)
          <input name="slot_key" placeholder="home_hero" />
        </label>
        <label className="field">
          Title
          <input name="title" />
        </label>
        <label className="field">
          Alternative text
          <input name="alt_text" required />
        </label>
        <label className="field">
          Display order
          <input name="display_order" type="number" defaultValue="0" />
        </label>
        <label className="field">
          Upload image (JPEG, PNG, WebP; max 5 MB)
          <input name="image" type="file" accept="image/jpeg,image/png,image/webp" required />
        </label>
        <label className="field">
          <input name="is_active" type="checkbox" defaultChecked /> Visible on public website
        </label>
        <div>
          <Button type="submit" disabled={busy}>
            {busy ? "Uploading…" : "Upload to Cloudinary"}
          </Button>
        </div>
      </form>
      {notice && (
        <p className="text-xs mb-5" role="status">
          {notice}
        </p>
      )}
      <section className="media-library-controls" aria-label="Media library section selector">
        <div>
          <h2>Media library</h2>
          <p>
            {visibleItems.length} {visibleItems.length === 1 ? "image" : "images"} shown
          </p>
        </div>
        <label className="field media-section-select">
          View section
          <select value={sectionFilter} onChange={(event) => setSectionFilter(event.target.value)}>
            <option value="all">All sections</option>
            {mediaSections.map((section) => (
              <option value={section} key={section}>
                {titleCase(section)}
              </option>
            ))}
          </select>
        </label>
        <div className="media-section-switcher" aria-label="Switch media section">
          <Button
            type="button"
            size="sm"
            variant={sectionFilter === "all" ? "default" : "ghost"}
            onClick={() => setSectionFilter("all")}
          >
            All
          </Button>
          {mediaSections.map((section) => (
            <Button
              type="button"
              size="sm"
              variant={sectionFilter === section ? "default" : "ghost"}
              onClick={() => setSectionFilter(section)}
              key={section}
            >
              {titleCase(section)}
            </Button>
          ))}
        </div>
      </section>
      <div className="image-grid">
        {visibleItems.map((s) => (
          <article className="image-card" key={s.id}>
            <div className="image-wrap">
              <img src={s.cloudinary_url} alt={s.alt_text} />
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await updateMedia(s.id, new FormData(e.currentTarget));
                  await refresh();
                  setNotice("Media updated.");
                } catch (reason) {
                  setNotice(reason instanceof Error ? reason.message : "Update failed.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              <label className="field mt-3">
                Title
                <input name="title" defaultValue={s.title} />
              </label>
              <label className="field mt-3">
                Alternative text
                <input name="alt_text" defaultValue={s.alt_text} />
              </label>
              <label className="field mt-3">
                Order
                <input name="display_order" type="number" defaultValue={s.display_order} />
              </label>
              <label className="field mt-3">
                <input name="is_active" type="checkbox" defaultChecked={s.is_active} /> Visible
              </label>
              <label className="field mt-3">
                Replace image
                <input name="image" type="file" accept="image/jpeg,image/png,image/webp" />
              </label>
              <Button type="submit" size="sm" disabled={busy}>
                Save changes
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="ml-2"
                disabled={busy}
                onClick={async () => {
                  if (!confirm("Delete this Cloudinary image permanently?")) return;
                  setBusy(true);
                  try {
                    await deleteMedia(s.id);
                    await refresh();
                  } catch (reason) {
                    setNotice(reason instanceof Error ? reason.message : "Delete failed.");
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                Delete image
              </Button>
            </form>
          </article>
        ))}
      </div>
      {visibleItems.length === 0 && (
        <div className="empty-state">
          <h2>No images in this section.</h2>
          <p>Choose All sections or upload an image using the section above.</p>
        </div>
      )}
    </>
  );
}
function Integrations() {
  return (
    <div className="grid md:grid-cols-2 gap-8">
      {["WhatsApp", "Email", "Meta", "Website enquiries"].map((s) => (
        <section className="border-b pb-7" key={s}>
          <h2 className="text-3xl">{s}</h2>
          <span className="status-badge my-4">Not connected</span>
          <p className="text-xs text-muted-foreground leading-7">
            Configuration and delivery require the future company service. No credentials are stored
            in this frontend.
          </p>
          <p className="sample-note mt-5">
            Notification history: no deliveries. Retry is unavailable until connected.
          </p>
        </section>
      ))}
    </div>
  );
}
function Employees() {
  const roles = ["Owner", "Manager", "Designer", "Sales executive", "Content editor"];
  return (
    <>
      <p className="sample-note mb-6">
        Permission design only. Actual permissions must be enforced by the future company service.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Area</th>
              {roles.map((r) => (
                <th key={r}>{r}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              "Business operations",
              "Enquiries & leads",
              "Projects & designs",
              "Quotations",
              "Appointments",
              "Website content",
              "Roles & settings",
            ].map((s, i) => (
              <tr key={s}>
                <td>{s}</td>
                {roles.map((r, j) => (
                  <td key={r}>
                    {j === 0 ||
                    (j === 1 && i < 5) ||
                    (j === 2 && i === 2) ||
                    (j === 3 && [1, 4].includes(i)) ||
                    (j === 4 && i === 5) ? (
                      <Check size={14} className="text-success" />
                    ) : (
                      "—"
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="text-3xl mt-9 mb-5">Employee invitation preview</h2>
      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault();
          alert("Invitation prepared in demo only. No email was sent.");
        }}
      >
        <label className="field">
          Name
          <input required />
        </label>
        <label className="field">
          Email
          <input type="email" required />
        </label>
        <label className="field">
          Role
          <select>
            {roles.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <div className="self-end">
          <Button type="submit">Prepare invitation</Button>
        </div>
      </form>
    </>
  );
}
function SettingsEditor({ cms = false }: { cms?: boolean }) {
  const [notice, setNotice] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setNotice("Changes prepared in demonstration only. The live website has not changed.");
      }}
    >
      <div className="form-grid">
        {(cms
          ? [
              "Homepage headline",
              "About introduction",
              "Featured projects",
              "Footer text",
              "SEO title",
              "Meta description",
            ]
          : [
              "Company name",
              "Contact phone",
              "Email",
              "Company profile address",
              "Governorpet showroom address",
              "Opening hours",
            ]
        ).map((s, i) => (
          <label className="field" key={s}>
            {s}
            <input
              defaultValue={
                cms
                  ? i === 0
                    ? "Transforming Spaces Into Experiences."
                    : ""
                  : ([company.name, company.phone, company.email, company.profileAddress, "", ""][
                      i
                    ] ?? "")
              }
            />
          </label>
        ))}
        <label className="field">
          Logo / cover image
          <input type="file" accept="image/*" />
        </label>
        <label className="field">
          Image alternative text
          <input />
        </label>
        <label className="field span-all">
          {cms ? "Content notes" : "Notification preferences"}
          <textarea />
        </label>
        <div className="span-all flex gap-3">
          <Button type="submit">Prepare changes</Button>
          {cms && (
            <Button variant="outline" asChild>
              <Link to="/">Preview website</Link>
            </Button>
          )}
        </div>
      </div>
      {notice && (
        <p role="status" className="text-xs text-success mt-5">
          {notice}
        </p>
      )}
    </form>
  );
}
function Reports() {
  const [from, setFrom] = useState("2026-12-01");
  const [to, setTo] = useState("2026-12-05");
  return (
    <>
      <div className="filter-row">
        <label className="field">
          From
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="field">
          To
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        <Button
          variant="outline"
          onClick={() => {
            const data = sampleRecords.filter((r) => r.date >= from && r.date <= to);
            const csv = [
              "Reference,Customer,Service,Status,Date",
              ...data.map((r) => [r.id, r.name, r.service, r.status, r.date].join(",")),
            ].join("\n");
            const a = document.createElement("a");
            a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
            a.download = "demonstration-enquiry-report.csv";
            a.click();
            URL.revokeObjectURL(a.href);
          }}
        >
          <Download />
          Export sample enquiries
        </Button>
      </div>
      <Dashboard />
    </>
  );
}
export function AdminPage({ module }: { module: AdminModule }) {
  const navigate = useNavigate();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!getAdminSession()) {
      navigate({ to: "/admin/login", replace: true });
      return;
    }
    setAllowed(true);
  }, [navigate]);

  if (!allowed) return null;

  return (
    <AdminLayout module={module}>
      <div className="admin-heading">
        <div>
          <div className="eyebrow text-primary mb-3">Lakshmi Durga Interiors</div>
          <h1>
            {module === "dashboard"
              ? "Your studio, at a glance."
              : module === "services"
                ? "Services & Products"
                : titleCase(module)}
          </h1>
          <p>
            {module === "dashboard"
              ? "A clear view of your conversations, projects and next steps."
              : module === "services"
                ? "Manage the services and products displayed on the public website."
                : "Manage and explore this area with clearly labelled sample data."}
          </p>
        </div>
        {module === "dashboard" && (
          <Button asChild>
            <Link to="/admin/enquiries">
              <Plus />
              New enquiry
            </Link>
          </Button>
        )}
      </div>
      {module === "dashboard" ? (
        <Dashboard />
      ) : module === "leads" ? (
        <LeadBoard />
      ) : module === "quotations" ? (
        <QuotationBuilder />
      ) : module === "designs" ? (
        <DesignsWorkspace />
      ) : module === "services" ? (
        <div className="space-y-10">
          <ServicesEditor />
          <ProductsEditor />
        </div>
      ) : module === "gallery" ? (
        <MediaManager />
      ) : module === "integrations" ? (
        <Integrations />
      ) : module === "employees" ? (
        <Employees />
      ) : module === "cms" ? (
        <div className="space-y-10">
          <CompanySectionsEditor />
          <SettingsEditor cms />
        </div>
      ) : module === "settings" ? (
        <SettingsManager />
      ) : module === "reports" ? (
        <Reports />
      ) : module === "testimonials" ? (
        <div className="empty-state">
          <h2>No verified customer reviews.</h2>
          <p>Review moderation and publication require the future company service.</p>
          <Button variant="outline" asChild className="mt-5">
            <Link to="/testimonials">Review submission preview</Link>
          </Button>
        </div>
      ) : module === "audit-logs" ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Timestamp</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Demo owner</td>
                <td>Opened workspace</td>
                <td>Dashboard</td>
                <td>Sample timestamp</td>
                <td>Illustrative audit entry — not a real security log</td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <RecordTable module={module} />
      )}
    </AdminLayout>
  );
}
