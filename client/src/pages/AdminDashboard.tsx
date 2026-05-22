import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Globe, ShieldCheck, FileEdit, Mail, ExternalLink, Download, LogOut, UserCog, KeyRound, Users, History } from "lucide-react";
import { Link } from "wouter";
import WebsiteContentManager from "@/components/WebsiteContentManager";
import { jsPDF } from "jspdf";

export default function AdminDashboard() {
  const { user, loading: authLoading, localLogin, isLoggingIn, logout } = useAuth();
  const [selectedTab, setSelectedTab] = useState("consultations");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginMode, setLoginMode] = useState<"master" | "sub_admin">("master");
  const [loginError, setLoginError] = useState("");
  const [showRecovery, setShowRecovery] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryKey, setRecoveryKey] = useState("");
  const [recoveryPassword, setRecoveryPassword] = useState("");
  const [recoveryMessage, setRecoveryMessage] = useState("");
  const [recoveryError, setRecoveryError] = useState("");
  const canLoadData = !authLoading && Boolean(user);
  const isMasterAdmin = user?.role === "admin";
  const isSubAdmin = user?.role === "sub_admin";

  // Fetch data for each submission type
  const consultations = trpc.consultations.list.useQuery({ limit: 100 }, { enabled: canLoadData });
  const proposals = trpc.proposals.list.useQuery({ limit: 100 }, { enabled: canLoadData });
  const deleteProposal = trpc.proposals.delete.useMutation({
    onSuccess: async () => {
      await proposals.refetch();
    },
  });
  const eventRegs = trpc.eventRegistrations.list.useQuery({ limit: 100 }, { enabled: canLoadData });
  const contacts = trpc.contact.list.useQuery({ limit: 100 }, { enabled: canLoadData });
  const sponsorships = trpc.sponsorships.list.useQuery({ limit: 100 }, { enabled: canLoadData });
  const hostEvents = trpc.hostEvent.list.useQuery({ limit: 100 }, { enabled: canLoadData });
  const careers = trpc.careers.list.useQuery({ limit: 100 }, { enabled: canLoadData });
  const newsletter = trpc.newsletter.list.useQuery({ limit: 100 }, { enabled: canLoadData });
  const masterSecurity = trpc.auth.getMasterSecurityInfo.useQuery(undefined, {
    enabled: canLoadData && isMasterAdmin,
  });
  const updateMasterCredentials = trpc.auth.updateMasterCredentials.useMutation();
  const recoverMasterPassword = trpc.auth.recoverMasterPassword.useMutation();
  const subAdmins = trpc.admin.subAdmins.list.useQuery(undefined, {
    enabled: canLoadData && isMasterAdmin,
  });
  const createSubAdmin = trpc.admin.subAdmins.create.useMutation({
    onSuccess: async () => {
      await subAdmins.refetch();
    },
  });
  const removeSubAdmin = trpc.admin.subAdmins.delete.useMutation({
    onSuccess: async () => {
      await subAdmins.refetch();
    },
  });
  const adminActivity = trpc.admin.activity.list.useQuery(
    { limit: 150, offset: 0 },
    { enabled: canLoadData && isMasterAdmin }
  );

  const [currentPassword, setCurrentPassword] = useState("");
  const [newMasterEmail, setNewMasterEmail] = useState("");
  const [newMasterPassword, setNewMasterPassword] = useState("");
  const [newRecoveryKey, setNewRecoveryKey] = useState("");
  const [masterSettingsError, setMasterSettingsError] = useState("");
  const [masterSettingsMessage, setMasterSettingsMessage] = useState("");

  const [subAdminName, setSubAdminName] = useState("");
  const [subAdminEmail, setSubAdminEmail] = useState("");
  const [subAdminPassword, setSubAdminPassword] = useState("");
  const [subAdminError, setSubAdminError] = useState("");

  const statCards = [
    { label: "Consultations", value: consultations.data?.length || 0 },
    { label: "Proposals", value: proposals.data?.length || 0 },
    { label: "Event Registrations", value: eventRegs.data?.length || 0 },
    { label: "Contact Enquiries", value: contacts.data?.length || 0 },
    { label: "Sponsorships", value: sponsorships.data?.length || 0 },
    { label: "Newsletter Subscribers", value: newsletter.data?.length || 0 },
  ];

  const quickLinks = [
    { label: "Homepage", href: "/" },
    { label: "About", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Events", href: "/events" },
    { label: "Insights", href: "/insights" },
    { label: "Contact", href: "/contact" },
  ];

  // Redirect if not authenticated
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "linear-gradient(135deg, #0A1A12 0%, #123122 55%, #0F2B1E 100%)" }}>
        <Card className="w-full max-w-md border-0 shadow-2xl" style={{ backgroundColor: "rgba(255,255,255,0.98)" }}>
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <img src="/gis-logo.png" alt="GIS Logo" className="w-10 h-10 object-contain" />
              <div>
                <p className="text-xs tracking-[0.18em] font-semibold" style={{ color: "#1A6B5C" }}>GIS ADMIN</p>
                <p className="text-[11px] text-emerald-700/70">Global Impactive Solutions</p>
              </div>
            </div>
            <CardTitle style={{ color: "#0A1A12" }}>Control Center Login</CardTitle>
            <CardDescription>
              Sign in as Master Admin or Sub Admin to access the GIS control center.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                setLoginError("");
                try {
                  await localLogin(email, password, loginMode);
                } catch {
                  setLoginError("Invalid email or password.");
                }
              }}
            >
              <div>
                <label className="text-sm font-medium text-emerald-900">Login mode</label>
                <div className="mt-2 grid grid-cols-2 gap-2 rounded-md border border-emerald-200 p-1">
                  <button
                    type="button"
                    onClick={() => setLoginMode("master")}
                    className={`rounded px-3 py-2 text-sm font-medium transition-colors ${
                      loginMode === "master"
                        ? "bg-emerald-700 text-white"
                        : "text-emerald-800 hover:bg-emerald-50"
                    }`}
                  >
                    Master Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoginMode("sub_admin")}
                    className={`rounded px-3 py-2 text-sm font-medium transition-colors ${
                      loginMode === "sub_admin"
                        ? "bg-emerald-700 text-white"
                        : "text-emerald-800 hover:bg-emerald-50"
                    }`}
                  >
                    Sub Admin
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-emerald-900">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-md border border-emerald-200 px-3 py-2 text-sm"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-emerald-900">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-md border border-emerald-200 px-3 py-2 text-sm"
                  placeholder="••••••••"
                />
              </div>
              {loginError && <p className="text-sm text-red-600">{loginError}</p>}
              <Button type="submit" className="w-full" style={{ backgroundColor: "#1A6B5C", color: "#F5F0E8" }} disabled={isLoggingIn}>
                {isLoggingIn ? "Signing in..." : "Sign In"}
              </Button>
              {loginMode === "master" && (
                <button
                  type="button"
                  onClick={() => {
                    setShowRecovery((value) => !value);
                    setRecoveryMessage("");
                    setRecoveryError("");
                  }}
                  className="w-full text-xs text-emerald-800 underline underline-offset-2 hover:text-emerald-900"
                >
                  {showRecovery ? "Hide password recovery" : "Forgot password? Recover master access"}
                </button>
              )}
            </form>
            {showRecovery && loginMode === "master" && (
              <form
                className="mt-5 space-y-3 rounded-lg border border-emerald-100 bg-emerald-50/40 p-4"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setRecoveryError("");
                  setRecoveryMessage("");
                  try {
                    await recoverMasterPassword.mutateAsync({
                      email: recoveryEmail,
                      recoveryKey,
                      newPassword: recoveryPassword,
                    });
                    setRecoveryMessage("Master password reset successful. You can now log in.");
                    setRecoveryEmail("");
                    setRecoveryKey("");
                    setRecoveryPassword("");
                  } catch (error: any) {
                    setRecoveryError(error?.message || "Recovery failed.");
                  }
                }}
              >
                <p className="text-sm font-semibold text-emerald-900">Master Admin Recovery</p>
                <input
                  type="email"
                  required
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  className="w-full rounded-md border border-emerald-200 px-3 py-2 text-sm"
                  placeholder="Master admin email"
                />
                <input
                  type="password"
                  required
                  value={recoveryKey}
                  onChange={(e) => setRecoveryKey(e.target.value)}
                  className="w-full rounded-md border border-emerald-200 px-3 py-2 text-sm"
                  placeholder="Recovery key"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={recoveryPassword}
                  onChange={(e) => setRecoveryPassword(e.target.value)}
                  className="w-full rounded-md border border-emerald-200 px-3 py-2 text-sm"
                  placeholder="New password (min 8 characters)"
                />
                {recoveryError && <p className="text-xs text-red-600">{recoveryError}</p>}
                {recoveryMessage && <p className="text-xs text-emerald-700">{recoveryMessage}</p>}
                <Button type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800 text-white" disabled={recoverMasterPassword.isPending}>
                  {recoverMasterPassword.isPending ? "Resetting..." : "Reset Master Password"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      new: "bg-emerald-100 text-emerald-800",
      contacted: "bg-amber-100 text-amber-800",
      scheduled: "bg-teal-100 text-teal-800",
      completed: "bg-green-100 text-green-800",
      reviewed: "bg-lime-100 text-lime-800",
      confirmed: "bg-green-100 text-green-800",
      read: "bg-slate-100 text-slate-700",
      replied: "bg-cyan-100 text-cyan-800",
      resolved: "bg-green-100 text-green-800",
      active: "bg-green-100 text-green-800",
      archived: "bg-zinc-200 text-zinc-700",
    };
    return colors[status] || "bg-emerald-100 text-emerald-800";
  };

  const formatFieldLabel = (key: string) =>
    key
      .replace(/([A-Z])/g, " $1")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase())
      .trim();

  const buildClientMailTo = (row: any, itemLabel: string) => {
    const subject = encodeURIComponent(`GIS Follow-up: ${itemLabel}`);
    const body = encodeURIComponent(
      `Hello ${row.fullName || "Client"},\n\nThank you for your ${itemLabel.toLowerCase()} with Global Impactive Solutions.\n\nOur team is following up regarding your submission.\n\nBest regards,\nGlobal Impactive Solutions`
    );
    return `mailto:${row.email}?subject=${subject}&body=${body}`;
  };

  const formatCellValue = (key: string, value: unknown) => {
    if (key === "status" && typeof value === "string") {
      return <Badge className={getStatusColor(value)}>{value}</Badge>;
    }
    if ((key === "createdAt" || key === "updatedAt") && value) {
      return new Date(String(value)).toLocaleString();
    }
    if (typeof value === "string" && value.length > 64) {
      return <span title={value}>{value.slice(0, 64)}...</span>;
    }
    if (value === null || value === undefined || value === "") {
      return "—";
    }
    return String(value);
  };

  type ReceiptKind = "consultation" | "proposal" | "eventRegistration" | "contact" | "sponsorship";

  const receiptConfig: Record<
    ReceiptKind,
    {
      code: string;
      title: string;
      serviceLabel: string;
      summaryField: string;
      focusFields: Array<{ label: string; field: string }>;
    }
  > = {
    consultation: {
      code: "CON",
      title: "Consultation Invoice",
      serviceLabel: "Consultation request intake",
      summaryField: "message",
      focusFields: [
        { label: "Service Interest", field: "serviceInterest" },
        { label: "Preferred Date", field: "preferredDate" },
      ],
    },
    proposal: {
      code: "PRO",
      title: "Proposal Invoice",
      serviceLabel: "Proposal request processing",
      summaryField: "description",
      focusFields: [
        { label: "Organisation", field: "organisation" },
        { label: "Service Interest", field: "serviceInterest" },
      ],
    },
    eventRegistration: {
      code: "EVT",
      title: "Event Registration Invoice",
      serviceLabel: "Event registration processing",
      summaryField: "specialRequests",
      focusFields: [
        { label: "Event", field: "eventName" },
        { label: "Ticket Type", field: "ticketType" },
      ],
    },
    contact: {
      code: "CNT",
      title: "Contact Enquiry Invoice",
      serviceLabel: "Contact enquiry processing",
      summaryField: "message",
      focusFields: [
        { label: "Enquiry Type", field: "enquiryType" },
        { label: "Subject", field: "subject" },
      ],
    },
    sponsorship: {
      code: "SPN",
      title: "Sponsorship Invoice",
      serviceLabel: "Sponsorship enquiry processing",
      summaryField: "additionalInfo",
      focusFields: [
        { label: "Organisation", field: "organisation" },
        { label: "Sponsorship Tier", field: "sponsorshipTier" },
        { label: "Event Interest", field: "eventInterest" },
      ],
    },
  };

  const createReceiptNumber = (row: any, kind: ReceiptKind) => {
    const date = new Date(row.createdAt || Date.now());
    const year = date.getFullYear();
    const ymd = `${year}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
    const fallback = Math.abs(
      String(row.email || row.fullName || "GIS")
        .split("")
        .reduce((acc, char) => acc + char.charCodeAt(0), 0)
    )
      .toString()
      .padStart(5, "0")
      .slice(-5);
    const idPart = row.id ? String(row.id).padStart(5, "0") : fallback;
    return `GIS-${receiptConfig[kind].code}-${ymd}-${idPart}-YR${String(year).slice(-2)}`;
  };

  const toDataUrl = async (url: string): Promise<string | null> => {
    try {
      const response = await fetch(url);
      if (!response.ok) return null;
      const blob = await response.blob();
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Failed to load logo"));
        reader.readAsDataURL(blob);
      });
    } catch {
      return null;
    }
  };

  const asReceiptValue = (value: unknown, fallback = "Not provided") => {
    if (value === null || value === undefined) return fallback;
    const text = String(value).trim();
    return text.length > 0 ? text : fallback;
  };

  const parseAmount = (value: unknown): number | null => {
    if (typeof value === "number" && Number.isFinite(value) && value > 0) return value;
    const cleaned = String(value ?? "").replace(/[^\d.-]/g, "");
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  };

  const formatKesAmount = (amount: number) =>
    `KES ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const downloadInquiryReceipt = async (row: any, kind: ReceiptKind) => {
    const config = receiptConfig[kind];
    const receiptNumber = createReceiptNumber(row, kind);
    const issueDate = new Date(row.createdAt || Date.now());

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 42;
    const contentWidth = pageWidth - margin * 2;
    const footerHeight = 44;
    const lineHeight = 13;
    const colorInk: [number, number, number] = [28, 34, 42];
    const colorMuted: [number, number, number] = [91, 99, 112];
    const colorGreen: [number, number, number] = [15, 75, 51];
    const colorGold: [number, number, number] = [180, 143, 54];
    const colorPanel: [number, number, number] = [248, 250, 252];
    const colorBorder: [number, number, number] = [222, 226, 232];
    const colorWhite: [number, number, number] = [255, 255, 255];
    let y = margin;

    const pageBottom = () => pageHeight - margin - footerHeight;

    const drawFooter = () => {
      doc.setDrawColor(...colorBorder);
      doc.line(margin, pageHeight - 46, pageWidth - margin, pageHeight - 46);
      doc.setTextColor(...colorMuted);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.text("Global Impactive Solutions Ltd | globalimpactivesolutions@gmail.com", margin, pageHeight - 31);
      doc.text(`Generated ${new Date().toLocaleString()} | ${receiptNumber}`, margin, pageHeight - 18);
    };

    const ensureSpace = (heightNeeded: number) => {
      if (y + heightNeeded > pageBottom()) {
        drawFooter();
        doc.addPage();
        y = margin;
      }
    };

    const wrapText = (text: string, width: number) =>
      doc.splitTextToSize(asReceiptValue(text, "Not provided"), Math.max(80, width));

    const estimateRowsHeight = (rows: Array<{ label: string; value: string }>, width: number) =>
      rows.reduce((height, rowData) => {
        const valueLines = wrapText(rowData.value, width);
        return height + 11 + valueLines.length * lineHeight + 9;
      }, 0);

    const drawInfoRows = (rows: Array<{ label: string; value: string }>, x: number, startY: number, width: number) => {
      let currentY = startY;
      for (const rowData of rows) {
        const valueLines = wrapText(rowData.value, width);
        doc.setTextColor(...colorMuted);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.text(rowData.label.toUpperCase(), x, currentY);
        currentY += 12;
        doc.setTextColor(...colorInk);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text(valueLines, x, currentY);
        currentY += valueLines.length * lineHeight + 9;
      }
      return currentY;
    };

    const drawCard = (
      title: string,
      rows: Array<{ label: string; value: string }>,
      x: number,
      top: number,
      width: number,
      minHeight = 0
    ) => {
      const innerX = x + 16;
      const rowWidth = width - 32;
      const height = Math.max(minHeight, 42 + estimateRowsHeight(rows, rowWidth));
      doc.setFillColor(...colorPanel);
      doc.setDrawColor(...colorBorder);
      doc.roundedRect(x, top, width, height, 8, 8, "FD");
      doc.setTextColor(...colorGreen);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(title, innerX, top + 23);
      drawInfoRows(rows, innerX, top + 45, rowWidth);
      return height;
    };

    const logoDataUrl = await toDataUrl("/gis-logo.png");
    const billToRows = [
      { label: "Client", value: asReceiptValue(row.fullName) },
      { label: "Email", value: asReceiptValue(row.email) },
      { label: "Phone", value: asReceiptValue(row.phone) },
      { label: "Type", value: config.title.replace(" Invoice", "") },
    ];
    const invoiceMetaRows = [
      { label: "Receipt No", value: receiptNumber },
      { label: "Issue Date", value: issueDate.toLocaleDateString() },
      { label: "Status", value: asReceiptValue(row.status, "received").toUpperCase() },
      { label: "Account Ref", value: String(row.id ?? "N/A") },
    ];
    const detailRows = config.focusFields.map((item) => ({
      label: item.label,
      value: asReceiptValue(row[item.field]),
    }));

    const budgetAmount = parseAmount((row as Record<string, unknown>).budget);
    const subtotalText = budgetAmount ? formatKesAmount(budgetAmount) : "Pending Quote";
    const grandTotalText = subtotalText;

    const detailInline = detailRows
      .map((item) => `${item.label}: ${item.value}`)
      .join(" | ");
    const serviceDescription = wrapText(
      detailInline.length > 0 ? detailInline : config.serviceLabel,
      contentWidth * 0.46
    );

    const summaryText = asReceiptValue(row[config.summaryField], "");
    const summaryLines = summaryText
      ? wrapText(summaryText, contentWidth - 32).slice(0, 10)
      : [];

    doc.setFillColor(...colorGreen);
    doc.rect(0, 0, pageWidth, 116, "F");
    doc.setFillColor(...colorGold);
    doc.rect(0, 111, pageWidth, 5, "F");

    if (logoDataUrl) {
      try {
        doc.addImage(logoDataUrl, "PNG", margin, y + 8, 48, 48);
      } catch {
        // Continue without logo if rendering fails.
      }
    }

    doc.setTextColor(...colorWhite);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("GLOBAL IMPACTIVE SOLUTIONS LTD", margin + 60, y + 28);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Strategic Advisory | Event Management | PR & Communications", margin + 60, y + 46);
    doc.text("Nairobi, Kenya", margin + 60, y + 62);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(26);
    doc.text("RECEIPT", pageWidth - margin, y + 32, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text(config.title, pageWidth - margin, y + 52, { align: "right" });
    doc.text(receiptNumber, pageWidth - margin, y + 68, { align: "right" });

    y = 142;
    const cardGap = 16;
    const cardWidth = (contentWidth - cardGap) / 2;
    const billHeight = 42 + estimateRowsHeight(billToRows, cardWidth - 32);
    const metaHeight = 42 + estimateRowsHeight(invoiceMetaRows, cardWidth - 32);
    const cardHeight = Math.max(billHeight, metaHeight);
    drawCard("Bill To", billToRows, margin, y, cardWidth, cardHeight);
    drawCard("Receipt Details", invoiceMetaRows, margin + cardWidth + cardGap, y, cardWidth, cardHeight);
    y += cardHeight + 22;

    doc.setTextColor(...colorGreen);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(28);
    doc.text(config.title.replace("Invoice", "Receipt"), margin, y);
    doc.setTextColor(...colorMuted);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("A clean acknowledgement of the submitted enquiry and current billing status.", margin, y + 18);
    y += 42;

    const tableX = margin;
    const tableW = contentWidth;
    const colW = {
      desc: tableW * 0.48,
      price: tableW * 0.18,
      qty: tableW * 0.12,
      total: tableW * 0.22,
    };
    const colX = [
      tableX,
      tableX + colW.desc,
      tableX + colW.desc + colW.price,
      tableX + colW.desc + colW.price + colW.qty,
      tableX + tableW,
    ];
    const tableHeaderH = 30;
    const tableRowH = Math.max(64, 32 + serviceDescription.length * lineHeight);
    ensureSpace(tableHeaderH + tableRowH + 22);

    doc.setFillColor(...colorGreen);
    doc.rect(tableX, y, tableW, tableHeaderH, "F");
    doc.setTextColor(...colorWhite);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("ITEM DESCRIPTION", tableX + 12, y + 19);
    doc.text("PRICE", colX[1] + 12, y + 19);
    doc.text("QTY", colX[2] + 12, y + 19);
    doc.text("TOTAL", colX[3] + 12, y + 19);

    y += tableHeaderH;
    doc.setFillColor(...colorWhite);
    doc.rect(tableX, y, tableW, tableRowH, "F");
    doc.setDrawColor(...colorBorder);
    doc.rect(tableX, y, tableW, tableRowH);
    for (let i = 1; i < colX.length - 1; i += 1) {
      doc.line(colX[i], y, colX[i], y + tableRowH);
    }
    doc.setTextColor(...colorInk);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.text(config.serviceLabel, tableX + 12, y + 18);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...colorMuted);
    doc.text(serviceDescription, tableX + 12, y + 35);
    doc.setTextColor(...colorInk);
    doc.setFontSize(10);
    doc.text(subtotalText, colX[1] + 12, y + 22);
    doc.text("1", colX[2] + 18, y + 22);
    doc.text(grandTotalText, colX[4] - 12, y + 22, { align: "right" });
    y += tableRowH + 20;

    const detailCardHeight = 42 + estimateRowsHeight(detailRows, contentWidth - 32);
    ensureSpace(detailCardHeight + 20);
    drawCard("Enquiry Details", detailRows, margin, y, contentWidth, detailCardHeight);
    y += detailCardHeight + 18;

    if (summaryLines.length > 0) {
      const summaryHeight = 48 + summaryLines.length * lineHeight;
      ensureSpace(summaryHeight + 18);
      doc.setFillColor(...colorPanel);
      doc.setDrawColor(...colorBorder);
      doc.roundedRect(margin, y, contentWidth, summaryHeight, 8, 8, "FD");
      doc.setTextColor(...colorGreen);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Client Note", margin + 16, y + 23);
      doc.setTextColor(...colorInk);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(summaryLines, margin + 16, y + 43);
      y += summaryHeight + 18;
    }

    const totalsHeight = 122;
    ensureSpace(totalsHeight + 28);
    const totalsTop = y;
    const leftBlockW = contentWidth * 0.52;
    const rightBlockW = contentWidth - leftBlockW - cardGap;
    const rightX = margin + leftBlockW + cardGap;

    doc.setFillColor(...colorPanel);
    doc.setDrawColor(...colorBorder);
    doc.roundedRect(margin, totalsTop, leftBlockW, totalsHeight, 8, 8, "FD");
    doc.setTextColor(...colorGreen);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Payment Information", margin + 16, totalsTop + 24);
    doc.setTextColor(...colorInk);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Payment method: Invoice / Bank Transfer", margin + 16, totalsTop + 46);
    doc.text("Payment status: Awaiting confirmation", margin + 16, totalsTop + 64);
    doc.text("Support: globalimpactivesolutions@gmail.com", margin + 16, totalsTop + 82);
    doc.setTextColor(...colorMuted);
    doc.setFontSize(9);
    doc.text("Final pricing may be updated after GIS review.", margin + 16, totalsTop + 102);

    doc.setFillColor(...colorPanel);
    doc.setDrawColor(...colorBorder);
    doc.roundedRect(rightX, totalsTop, rightBlockW, totalsHeight, 8, 8, "FD");
    doc.setTextColor(...colorInk);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Sub Total", rightX + 16, totalsTop + 28);
    doc.text(subtotalText, rightX + rightBlockW - 16, totalsTop + 28, { align: "right" });
    doc.text("Tax (VAT 0%)", rightX + 16, totalsTop + 48);
    doc.text("KES 0.00", rightX + rightBlockW - 16, totalsTop + 48, { align: "right" });
    doc.setFillColor(...colorGreen);
    doc.roundedRect(rightX + 12, totalsTop + 66, rightBlockW - 24, 38, 6, 6, "F");
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...colorWhite);
    doc.text("GRAND TOTAL", rightX + 24, totalsTop + 90);
    doc.text(grandTotalText, rightX + rightBlockW - 24, totalsTop + 90, { align: "right" });
    y += totalsHeight + 18;

    ensureSpace(84);
    doc.setTextColor(...colorInk);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Thank you for your business.", margin, y + 16);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const closingLines = wrapText(
      "This invoice acknowledges receipt of your enquiry. Our team will provide next steps and pricing shortly.",
      contentWidth * 0.62
    );
    doc.text(closingLines, margin, y + 36);
    doc.setDrawColor(...colorBorder);
    doc.line(pageWidth - margin - 155, y + 8, pageWidth - margin, y + 8);
    doc.setFont("helvetica", "bold");
    doc.text("GIS Accounts Team", pageWidth - margin, y + 26, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.text("Global Impactive Solutions Ltd", pageWidth - margin, y + 42, { align: "right" });

    drawFooter();
    doc.save(`${receiptNumber}.pdf`);
  };

  type SubmissionTableProps = {
    data?: any[];
    columns: string[];
    itemLabel: string;
    emptyMessage: string;
    onDeleteRow?: (row: any) => Promise<void>;
    receiptKind?: ReceiptKind;
  };

  function SubmissionTable({
    data,
    columns,
    itemLabel,
    emptyMessage,
    onDeleteRow,
    receiptKind,
  }: SubmissionTableProps) {
    const [selectedRow, setSelectedRow] = useState<any | null>(null);

    return (
      <div className="space-y-4">
        <div className="overflow-x-auto rounded-xl border border-emerald-100">
          <table className="w-full text-sm">
            <thead className="border-b" style={{ backgroundColor: "#F3F8F4" }}>
              <tr>
                {columns.map((col) => (
                  <th key={col} className="px-4 py-2 text-left font-semibold text-emerald-900">
                    {formatFieldLabel(col)}
                  </th>
                ))}
                <th className="px-4 py-2 text-left font-semibold text-emerald-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data && data.length > 0 ? (
                data.map((row, idx) => (
                  <tr key={row.id ?? idx} className="border-b hover:bg-emerald-50/40">
                    {columns.map((key) => (
                      <td key={key} className="px-4 py-2">
                        {formatCellValue(key, row[key])}
                      </td>
                    ))}
                    <td className="px-4 py-2">
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" className="border-emerald-200 text-emerald-800 hover:bg-emerald-50" onClick={() => setSelectedRow(row)}>
                          View
                        </Button>
                        {row.email && (
                          <a href={buildClientMailTo(row, itemLabel)}>
                            <Button size="sm" variant="outline" className="border-emerald-200 text-emerald-800 hover:bg-emerald-50">
                              Email
                            </Button>
                          </a>
                        )}
                        {receiptKind && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-emerald-200 text-emerald-800 hover:bg-emerald-50"
                            onClick={() => downloadInquiryReceipt(row, receiptKind)}
                          >
                            Receipt
                          </Button>
                        )}
                        {onDeleteRow && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={async () => {
                              await onDeleteRow(row);
                              if (selectedRow?.id === row.id) setSelectedRow(null);
                            }}
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-emerald-700/70">
                    {emptyMessage}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {selectedRow && (
          <div className="border border-emerald-100 rounded-lg p-5 bg-emerald-50/30">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="text-lg font-semibold text-emerald-900">{itemLabel} Details</h3>
              <div className="flex flex-wrap gap-2">
                {selectedRow.email && (
                  <a href={buildClientMailTo(selectedRow, itemLabel)}>
                    <Button size="sm" variant="outline" className="border-emerald-200 text-emerald-800 hover:bg-emerald-50">
                      <Mail className="mr-2 h-4 w-4" /> Email Client
                    </Button>
                  </a>
                )}
                {receiptKind && (
                  <Button size="sm" variant="outline" className="border-emerald-200 text-emerald-800 hover:bg-emerald-50" onClick={() => downloadInquiryReceipt(selectedRow, receiptKind)}>
                    <Download className="mr-2 h-4 w-4" /> Download Receipt
                  </Button>
                )}
                <Button size="sm" variant="outline" className="border-emerald-200 text-emerald-800 hover:bg-emerald-50" onClick={() => setSelectedRow(null)}>
                  Close
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {Object.entries(selectedRow).map(([key, value]) => (
                <div key={key} className={key === "description" || key === "message" || key === "coverLetter" ? "md:col-span-2" : ""}>
                  <strong>{formatFieldLabel(key)}:</strong>{" "}
                  <span className="text-emerald-900/80 whitespace-pre-wrap">
                    {key === "createdAt" || key === "updatedAt"
                      ? new Date(String(value)).toLocaleString()
                      : value === null || value === undefined || value === ""
                        ? "—"
                        : String(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F5F8F5" }}>
      {/* Header */}
      <div className="border-b" style={{ backgroundColor: "#0A1A12", borderColor: "rgba(127,191,63,0.18)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/gis-logo.png" alt="GIS Logo" className="w-10 h-10 object-contain" />
            <div>
              <h1 className="text-2xl font-bold" style={{ color: "#F5F0E8" }}>GIS Admin Control Center</h1>
              <p className="text-sm" style={{ color: "rgba(245,240,232,0.65)" }}>
                Full website operations: content, submissions, enquiries, and publishing.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              className={
                isMasterAdmin
                  ? "bg-emerald-100 text-emerald-900 border border-emerald-200"
                  : "bg-amber-100 text-amber-900 border border-amber-200"
              }
            >
              {isMasterAdmin ? "Master Admin" : "Sub Admin (Read-only)"}
            </Badge>
            <a href="/" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="gap-2 border-emerald-500/40 text-emerald-200 hover:bg-emerald-600/20">
                <Globe className="h-4 w-4" /> Open Website
              </Button>
            </a>
            <a href="/admin" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="gap-2 border-emerald-500/40 text-emerald-200 hover:bg-emerald-600/20">
                <ExternalLink className="h-4 w-4" /> Admin View
              </Button>
            </a>
            <Button
              variant="outline"
              className="gap-2 border-emerald-500/40 text-emerald-200 hover:bg-emerald-600/20"
              onClick={async () => {
                await logout();
                setSelectedTab("consultations");
              }}
            >
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 mb-6">
          {statCards.map((item) => (
            <Card key={item.label} className="border-emerald-100 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs uppercase tracking-[0.08em] text-emerald-700">{item.label}</p>
                <p className="text-2xl font-bold text-emerald-900 mt-1">{item.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <div className="mb-6 overflow-x-auto pb-2">
            <TabsList className="inline-flex h-auto min-w-max gap-2 bg-emerald-50 border border-emerald-100 p-1">
              <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm" value="control">Control</TabsTrigger>
              {isMasterAdmin && <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm" value="access">Access</TabsTrigger>}
              {isMasterAdmin && <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm" value="activity">Activity</TabsTrigger>}
              <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm" value="consultations">Consultations</TabsTrigger>
              <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm" value="proposals">Proposals</TabsTrigger>
              <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm" value="events">Events</TabsTrigger>
              <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm" value="contact">Contact</TabsTrigger>
              <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm" value="sponsorships">Sponsorships</TabsTrigger>
              <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm" value="hostEvent">Host Event</TabsTrigger>
              <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm" value="careers">Careers</TabsTrigger>
              <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm" value="newsletter">Newsletter</TabsTrigger>
              <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm" value="content">Content</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="control">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2 border-emerald-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-emerald-900">
                    <ShieldCheck className="h-5 w-5 text-emerald-700" />
                    Website Control Access
                  </CardTitle>
                  <CardDescription>
                    Use this admin to manage live submissions and publish website content updates from one place.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-emerald-900/80">
                  <div className="p-4 rounded-lg border border-emerald-100 bg-emerald-50/40">
                    <p className="font-semibold text-emerald-900 mb-1">What you can control now</p>
                    <p>
                      {isMasterAdmin
                        ? "Consultations, proposals, events, contact enquiries, sponsorships, careers, newsletter subscriptions, website content publishing, master credentials, and sub-admin access."
                        : "Consultations, proposals, events, contact enquiries, sponsorships, careers, newsletter subscriptions, and published website content (read-only)."}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border border-emerald-100 bg-white">
                    <p className="font-semibold text-emerald-900 mb-1">Brand & media control</p>
                    <p>Primary page media is now localized under <code>d:\gis-website\client\public\site-images</code>. You can update these assets directly and keep brand visuals consistent.</p>
                  </div>
                  <div className="p-4 rounded-lg border border-emerald-100 bg-white">
                    <p className="font-semibold text-emerald-900 mb-1">Publishing workflow</p>
                    <p>
                      {isMasterAdmin
                        ? "Use the Content tab to create, edit, and delete updates/events published to the public website."
                        : "You can review current content in the Content tab, but publishing actions are restricted to the master admin."}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-emerald-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-emerald-900">
                    <FileEdit className="h-5 w-5 text-emerald-700" />
                    Quick Website Links
                  </CardTitle>
                  <CardDescription>Open and verify public pages quickly.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {quickLinks.map((linkItem) => (
                    <Link key={linkItem.href} href={linkItem.href}>
                      <div className="rounded-md border border-emerald-100 px-3 py-2 text-sm hover:bg-emerald-50 transition-colors cursor-pointer flex items-center justify-between">
                        <span>{linkItem.label}</span>
                        <ExternalLink className="h-4 w-4 text-emerald-700" />
                      </div>
                    </Link>
                  ))}
                  <div className="rounded-md border border-emerald-100 px-3 py-2 text-sm bg-emerald-50/40 text-emerald-900 flex items-start gap-2 mt-3">
                    <Mail className="h-4 w-4 mt-0.5" />
                    Admin alerts: <strong>configured via ADMIN_EMAIL_ADDRESS / ADMIN_EMAIL_ADDRESSES</strong>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {isMasterAdmin && (
            <TabsContent value="access">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <Card className="border-emerald-100 shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <UserCog className="h-5 w-5 text-emerald-700" />
                      Master Admin Security
                    </CardTitle>
                    <CardDescription>Update master email, password, and recovery key.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="rounded-md border border-emerald-100 bg-emerald-50/40 p-3 text-sm text-emerald-900">
                      <p>
                        Current master email:{" "}
                        <strong>{masterSecurity.data?.email || "Not configured"}</strong>
                      </p>
                      <p className="mt-1 text-xs text-emerald-700">
                        Recovery key configured: {masterSecurity.data?.hasRecoveryKey ? "Yes" : "No"}
                      </p>
                    </div>
                    <form
                      className="space-y-3"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setMasterSettingsError("");
                        setMasterSettingsMessage("");
                        if (!newMasterEmail && !newMasterPassword && !newRecoveryKey) {
                          setMasterSettingsError("Provide at least one new value to update.");
                          return;
                        }
                        try {
                          const result = await updateMasterCredentials.mutateAsync({
                            currentPassword,
                            newEmail: newMasterEmail || undefined,
                            newPassword: newMasterPassword || undefined,
                            newRecoveryKey: newRecoveryKey || undefined,
                          });
                          setMasterSettingsMessage(`Master credentials updated successfully (${result.email}).`);
                          setCurrentPassword("");
                          setNewMasterEmail("");
                          setNewMasterPassword("");
                          setNewRecoveryKey("");
                          await masterSecurity.refetch();
                        } catch (error: any) {
                          setMasterSettingsError(error?.message || "Failed to update master credentials.");
                        }
                      }}
                    >
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full rounded-md border border-emerald-200 px-3 py-2 text-sm"
                        placeholder="Current master password"
                      />
                      <input
                        type="email"
                        value={newMasterEmail}
                        onChange={(e) => setNewMasterEmail(e.target.value)}
                        className="w-full rounded-md border border-emerald-200 px-3 py-2 text-sm"
                        placeholder="New master email (optional)"
                      />
                      <input
                        type="password"
                        minLength={8}
                        value={newMasterPassword}
                        onChange={(e) => setNewMasterPassword(e.target.value)}
                        className="w-full rounded-md border border-emerald-200 px-3 py-2 text-sm"
                        placeholder="New password (optional, min 8)"
                      />
                      <input
                        type="password"
                        minLength={8}
                        value={newRecoveryKey}
                        onChange={(e) => setNewRecoveryKey(e.target.value)}
                        className="w-full rounded-md border border-emerald-200 px-3 py-2 text-sm"
                        placeholder="New recovery key (optional, min 8)"
                      />
                      {masterSettingsError && <p className="text-xs text-red-600">{masterSettingsError}</p>}
                      {masterSettingsMessage && <p className="text-xs text-emerald-700">{masterSettingsMessage}</p>}
                      <Button type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800 text-white" disabled={updateMasterCredentials.isPending}>
                        <KeyRound className="mr-2 h-4 w-4" />
                        {updateMasterCredentials.isPending ? "Updating..." : "Update Master Credentials"}
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card className="border-emerald-100 shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-emerald-700" />
                      Sub Admin Accounts
                    </CardTitle>
                    <CardDescription>Create up to 7 sub-admin accounts with read-only access.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <form
                      className="space-y-3 rounded-md border border-emerald-100 bg-emerald-50/40 p-3"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setSubAdminError("");
                        try {
                          await createSubAdmin.mutateAsync({
                            fullName: subAdminName,
                            email: subAdminEmail,
                            password: subAdminPassword,
                          });
                          setSubAdminName("");
                          setSubAdminEmail("");
                          setSubAdminPassword("");
                        } catch (error: any) {
                          setSubAdminError(error?.message || "Failed to create sub-admin.");
                        }
                      }}
                    >
                      <input
                        type="text"
                        required
                        value={subAdminName}
                        onChange={(e) => setSubAdminName(e.target.value)}
                        className="w-full rounded-md border border-emerald-200 px-3 py-2 text-sm"
                        placeholder="Sub admin full name"
                      />
                      <input
                        type="email"
                        required
                        value={subAdminEmail}
                        onChange={(e) => setSubAdminEmail(e.target.value)}
                        className="w-full rounded-md border border-emerald-200 px-3 py-2 text-sm"
                        placeholder="Sub admin email"
                      />
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={subAdminPassword}
                        onChange={(e) => setSubAdminPassword(e.target.value)}
                        className="w-full rounded-md border border-emerald-200 px-3 py-2 text-sm"
                        placeholder="Temporary password (min 8)"
                      />
                      {subAdminError && <p className="text-xs text-red-600">{subAdminError}</p>}
                      <Button type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800 text-white" disabled={createSubAdmin.isPending}>
                        {createSubAdmin.isPending ? "Creating..." : "Create Sub Admin"}
                      </Button>
                    </form>

                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-emerald-900">
                        Existing sub-admins ({subAdmins.data?.length || 0}/7)
                      </p>
                      {subAdmins.isLoading ? (
                        <div className="flex justify-center py-6">
                          <Loader2 className="animate-spin" />
                        </div>
                      ) : subAdmins.data && subAdmins.data.length > 0 ? (
                        <div className="space-y-2">
                          {subAdmins.data.map((subAdmin) => (
                            <div key={subAdmin.id} className="rounded-md border border-emerald-100 bg-white p-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <p className="text-sm font-semibold text-emerald-900">{subAdmin.fullName}</p>
                                  <p className="text-xs text-emerald-700">{subAdmin.email}</p>
                                  <p className="text-xs text-emerald-700/80">
                                    Last sign-in: {subAdmin.lastSignedIn ? new Date(String(subAdmin.lastSignedIn)).toLocaleString() : "Never"}
                                  </p>
                                </div>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={async () => {
                                    await removeSubAdmin.mutateAsync({ id: Number(subAdmin.id) });
                                  }}
                                >
                                  Delete
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-emerald-700/70">No sub-admin accounts created yet.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          )}

          {isMasterAdmin && (
            <TabsContent value="activity">
              <Card className="border-emerald-100 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5 text-emerald-700" />
                    Admin Activity History
                  </CardTitle>
                  <CardDescription>Audit trail for master and sub-admin actions.</CardDescription>
                </CardHeader>
                <CardContent>
                  {adminActivity.isLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="animate-spin" />
                    </div>
                  ) : adminActivity.data && adminActivity.data.length > 0 ? (
                    <div className="overflow-x-auto rounded-xl border border-emerald-100">
                      <table className="w-full text-sm">
                        <thead className="border-b" style={{ backgroundColor: "#F3F8F4" }}>
                          <tr>
                            <th className="px-4 py-2 text-left font-semibold text-emerald-900">When</th>
                            <th className="px-4 py-2 text-left font-semibold text-emerald-900">Actor</th>
                            <th className="px-4 py-2 text-left font-semibold text-emerald-900">Role</th>
                            <th className="px-4 py-2 text-left font-semibold text-emerald-900">Action</th>
                            <th className="px-4 py-2 text-left font-semibold text-emerald-900">Details</th>
                          </tr>
                        </thead>
                        <tbody>
                          {adminActivity.data.map((entry) => (
                            <tr key={entry.id} className="border-b hover:bg-emerald-50/40">
                              <td className="px-4 py-2">{new Date(String(entry.createdAt)).toLocaleString()}</td>
                              <td className="px-4 py-2">{entry.actorEmail}</td>
                              <td className="px-4 py-2">{entry.actorRole}</td>
                              <td className="px-4 py-2">{entry.action}</td>
                              <td className="px-4 py-2">{entry.details || "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-sm text-emerald-700/70">No admin activity logs yet.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Consultation Bookings */}
          <TabsContent value="consultations">
            <Card className="border-emerald-100 shadow-sm">
              <CardHeader>
                <CardTitle>Consultation Bookings</CardTitle>
                <CardDescription>
                  {consultations.data?.length || 0} total submissions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {consultations.isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="animate-spin" />
                  </div>
                ) : (
                  <SubmissionTable
                    data={consultations.data}
                    columns={["fullName", "email", "organisation", "serviceInterest", "status", "createdAt"]}
                    itemLabel="Consultation Booking"
                    emptyMessage="No consultation bookings yet"
                    receiptKind="consultation"
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Proposal Requests */}
          <TabsContent value="proposals">
            <Card className="border-emerald-100 shadow-sm">
              <CardHeader>
                <CardTitle>Proposal Requests</CardTitle>
                <CardDescription>
                  {proposals.data?.length || 0} total submissions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {proposals.isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="animate-spin" />
                  </div>
                ) : (
                  <SubmissionTable
                    data={proposals.data}
                    columns={["fullName", "organisation", "email", "serviceInterest", "status", "createdAt"]}
                    itemLabel="Proposal Request"
                    emptyMessage="No proposal requests yet"
                    receiptKind="proposal"
                    onDeleteRow={isMasterAdmin ? async (row) => {
                      await deleteProposal.mutateAsync({ id: Number(row.id) });
                      await proposals.refetch();
                    } : undefined}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Event Registrations */}
          <TabsContent value="events">
            <Card className="border-emerald-100 shadow-sm">
              <CardHeader>
                <CardTitle>Event Registrations</CardTitle>
                <CardDescription>
                  {eventRegs.data?.length || 0} total registrations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {eventRegs.isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="animate-spin" />
                  </div>
                ) : (
                  <SubmissionTable
                    data={eventRegs.data}
                    columns={["fullName", "email", "eventName", "organisation", "status", "createdAt"]}
                    itemLabel="Event Registration"
                    emptyMessage="No event registrations yet"
                    receiptKind="eventRegistration"
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Contact Submissions */}
          <TabsContent value="contact">
            <Card className="border-emerald-100 shadow-sm">
              <CardHeader>
                <CardTitle>Contact Form Submissions</CardTitle>
                <CardDescription>
                  {contacts.data?.length || 0} total submissions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {contacts.isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="animate-spin" />
                  </div>
                ) : (
                  <SubmissionTable
                    data={contacts.data}
                    columns={["fullName", "email", "enquiryType", "subject", "status", "createdAt"]}
                    itemLabel="Contact Enquiry"
                    emptyMessage="No contact enquiries yet"
                    receiptKind="contact"
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sponsorship Enquiries */}
          <TabsContent value="sponsorships">
            <Card className="border-emerald-100 shadow-sm">
              <CardHeader>
                <CardTitle>Sponsorship Enquiries</CardTitle>
                <CardDescription>
                  {sponsorships.data?.length || 0} total enquiries
                </CardDescription>
              </CardHeader>
              <CardContent>
                {sponsorships.isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="animate-spin" />
                  </div>
                ) : (
                  <SubmissionTable
                    data={sponsorships.data}
                    columns={["fullName", "organisation", "email", "sponsorshipTier", "status", "createdAt"]}
                    itemLabel="Sponsorship Enquiry"
                    emptyMessage="No sponsorship enquiries yet"
                    receiptKind="sponsorship"
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Host Event Enquiries */}
          <TabsContent value="hostEvent">
            <Card className="border-emerald-100 shadow-sm">
              <CardHeader>
                <CardTitle>Host Event Enquiries</CardTitle>
                <CardDescription>
                  {hostEvents.data?.length || 0} total enquiries
                </CardDescription>
              </CardHeader>
              <CardContent>
                {hostEvents.isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="animate-spin" />
                  </div>
                ) : (
                  <SubmissionTable
                    data={hostEvents.data}
                    columns={["fullName", "organisation", "email", "eventType", "status", "createdAt"]}
                    itemLabel="Host Event Enquiry"
                    emptyMessage="No host event enquiries yet"
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Job Applications */}
          <TabsContent value="careers">
            <Card className="border-emerald-100 shadow-sm">
              <CardHeader>
                <CardTitle>Job Applications</CardTitle>
                <CardDescription>
                  {careers.data?.length || 0} total applications
                </CardDescription>
              </CardHeader>
              <CardContent>
                {careers.isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="animate-spin" />
                  </div>
                ) : (
                  <SubmissionTable
                    data={careers.data}
                    columns={["fullName", "email", "position", "status", "createdAt"]}
                    itemLabel="Career Application"
                    emptyMessage="No job applications yet"
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Newsletter Subscriptions */}
          <TabsContent value="newsletter">
            <Card className="border-emerald-100 shadow-sm">
              <CardHeader>
                <CardTitle>Newsletter Subscriptions</CardTitle>
                <CardDescription>
                  {newsletter.data?.length || 0} total subscribers
                </CardDescription>
              </CardHeader>
              <CardContent>
                {newsletter.isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="animate-spin" />
                  </div>
                ) : (
                  <SubmissionTable
                    data={newsletter.data}
                    columns={["email", "status", "createdAt"]}
                    itemLabel="Newsletter Subscription"
                    emptyMessage="No newsletter subscriptions yet"
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content">
            <WebsiteContentManager readOnly={isSubAdmin} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

