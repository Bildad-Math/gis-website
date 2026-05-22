import { useEffect, useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Pencil, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

type ContentType = "update" | "campaign" | "event";

type WebsiteContentItem = {
  id: string;
  type: ContentType;
  title: string;
  summary: string;
  body: string;
  category: string;
  imageUrl: string | null;
  published: boolean;
  featured: boolean;
  eventDate: string | null;
  eventTime: string | null;
  location: string | null;
  venue: string | null;
  updatedAt: string;
};

type FormState = {
  id?: string;
  type: ContentType;
  title: string;
  summary: string;
  body: string;
  category: string;
  imageUrl: string;
  published: boolean;
  featured: boolean;
  eventDate: string;
  eventTime: string;
  location: string;
  venue: string;
};

const emptyForm: FormState = {
  type: "update",
  title: "",
  summary: "",
  body: "",
  category: "General",
  imageUrl: "",
  published: true,
  featured: false,
  eventDate: "",
  eventTime: "",
  location: "",
  venue: "",
};

function toFormState(item: WebsiteContentItem): FormState {
  return {
    id: item.id,
    type: item.type,
    title: item.title,
    summary: item.summary,
    body: item.body,
    category: item.category,
    imageUrl: item.imageUrl || "",
    published: item.published,
    featured: item.featured,
    eventDate: item.eventDate || "",
    eventTime: item.eventTime || "",
    location: item.location || "",
    venue: item.venue || "",
  };
}

async function fileToDataUrl(file: File): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

type WebsiteContentManagerProps = {
  readOnly?: boolean;
};

export default function WebsiteContentManager({ readOnly = false }: WebsiteContentManagerProps) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const contentQuery = trpc.content.adminList.useQuery();
  const createMutation = trpc.content.create.useMutation({
    onSuccess: async () => {
      toast.success("Content published.");
      await contentQuery.refetch();
    },
  });
  const updateMutation = trpc.content.update.useMutation({
    onSuccess: async () => {
      toast.success("Content updated.");
      await contentQuery.refetch();
    },
  });
  const deleteMutation = trpc.content.delete.useMutation({
    onSuccess: async () => {
      toast.success("Content deleted.");
      await contentQuery.refetch();
    },
  });
  const uploadMutation = trpc.content.uploadImage.useMutation();

  const items = (contentQuery.data ?? []) as WebsiteContentItem[];

  const grouped = useMemo(() => ({
    updates: items.filter((item) => item.type === "update" || item.type === "campaign"),
    events: items.filter((item) => item.type === "event"),
  }), [items]);

  useEffect(() => {
    if (!editingId) return;
    const current = items.find((item) => item.id === editingId);
    if (current) setForm(toFormState(current));
  }, [editingId, items]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnly) return;
    const payload = {
      type: form.type,
      title: form.title,
      summary: form.summary,
      body: form.body,
      category: form.category,
      imageUrl: form.imageUrl || null,
      published: form.published,
      featured: form.featured,
      eventDate: form.type === "event" ? form.eventDate || null : null,
      eventTime: form.type === "event" ? form.eventTime || null : null,
      location: form.type === "event" ? form.location || null : null,
      venue: form.type === "event" ? form.venue || null : null,
    };

    if (editingId) {
      await updateMutation.mutateAsync({ id: editingId, ...payload });
    } else {
      await createMutation.mutateAsync(payload);
    }

    setForm(emptyForm);
    setEditingId(null);
  };

  const handleImageUpload = async (file?: File | null) => {
    if (readOnly) return;
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const uploaded = await uploadMutation.mutateAsync({
        base64Data: dataUrl,
        mimeType: file.type || "application/octet-stream",
        fileName: file.name,
      });
      setForm((current) => ({ ...current, imageUrl: uploaded.url }));
      toast.success("Image uploaded.");
    } catch {
      toast.error("Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      {readOnly ? (
        <Card className="border-amber-200 shadow-sm bg-amber-50/60">
          <CardHeader>
            <CardTitle className="text-amber-900">Read-only content access</CardTitle>
            <CardDescription className="text-amber-800/80">
              You are signed in as a sub-admin. Publishing, editing, and deleting website content is restricted to the master admin.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
      <Card className="border-emerald-100 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-3 mb-1">
            <img src="/gis-logo.png" alt="GIS Logo" className="w-8 h-8 object-contain" />
            <p className="text-xs font-semibold tracking-[0.14em]" style={{ color: "#1A6B5C" }}>WEBSITE CONTENT CONTROL</p>
          </div>
          <CardTitle className="text-emerald-900">Publish Website Content</CardTitle>
          <CardDescription>Create updates, campaigns, and events that appear on the public site.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Content Type</Label>
                <Select value={form.type} onValueChange={(value) => setForm((current) => ({ ...current, type: value as ContentType }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="update">Update</SelectItem>
                    <SelectItem value="campaign">Campaign</SelectItem>
                    <SelectItem value="event">Event</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Category</Label>
                <Input className="mt-1" value={form.category} onChange={(e) => setForm((current) => ({ ...current, category: e.target.value }))} placeholder="e.g. Strategy, Leadership, Event" />
              </div>
            </div>

            <div>
              <Label>Title</Label>
              <Input className="mt-1" value={form.title} onChange={(e) => setForm((current) => ({ ...current, title: e.target.value }))} required />
            </div>

            <div>
              <Label>Summary</Label>
              <Textarea className="mt-1" rows={3} value={form.summary} onChange={(e) => setForm((current) => ({ ...current, summary: e.target.value }))} required />
            </div>

            <div>
              <Label>Body / Details</Label>
              <Textarea className="mt-1" rows={6} value={form.body} onChange={(e) => setForm((current) => ({ ...current, body: e.target.value }))} required />
            </div>

            {form.type === "event" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Event Date</Label>
                  <Input className="mt-1" value={form.eventDate} onChange={(e) => setForm((current) => ({ ...current, eventDate: e.target.value }))} placeholder="15 May 2026" />
                </div>
                <div>
                  <Label>Event Time</Label>
                  <Input className="mt-1" value={form.eventTime} onChange={(e) => setForm((current) => ({ ...current, eventTime: e.target.value }))} placeholder="8:00 AM - 5:00 PM" />
                </div>
                <div>
                  <Label>Location</Label>
                  <Input className="mt-1" value={form.location} onChange={(e) => setForm((current) => ({ ...current, location: e.target.value }))} placeholder="Nairobi, Kenya" />
                </div>
                <div>
                  <Label>Venue</Label>
                  <Input className="mt-1" value={form.venue} onChange={(e) => setForm((current) => ({ ...current, venue: e.target.value }))} placeholder="The Safari Park Hotel" />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
              <div>
                <Label>Image URL or Upload</Label>
                <Input className="mt-1" value={form.imageUrl} onChange={(e) => setForm((current) => ({ ...current, imageUrl: e.target.value }))} placeholder="https://... or upload a file below" />
              </div>
              <div>
                <Label>Upload Image</Label>
                <Input
                  className="mt-1"
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    await handleImageUpload(e.target.files?.[0]);
                    e.currentTarget.value = "";
                  }}
                />
              </div>
            </div>

            {form.imageUrl && (
              <div className="rounded-md border border-emerald-100 p-3 bg-emerald-50/30">
                <img src={form.imageUrl} alt="Preview" className="max-h-56 w-full object-cover rounded-md" />
              </div>
            )}

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={form.published} onCheckedChange={(checked) => setForm((current) => ({ ...current, published: checked === true }))} />
                Publish immediately
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={form.featured} onCheckedChange={(checked) => setForm((current) => ({ ...current, featured: checked === true }))} />
                Mark as featured
              </label>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" className="bg-emerald-700 hover:bg-emerald-800 text-white" disabled={isSaving || uploading}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {editingId ? "Update Content" : "Publish Content"}
              </Button>
              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                >
                  Cancel Edit
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-emerald-100 shadow-sm">
          <CardHeader>
            <CardTitle>Updates & Campaigns</CardTitle>
            <CardDescription>{grouped.updates.length} published or draft items</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {grouped.updates.length === 0 ? (
              <p className="text-sm text-emerald-700/70">No updates yet.</p>
            ) : grouped.updates.map((item) => (
              <div key={item.id} className="rounded-lg border p-4 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-emerald-900">{item.title}</h3>
                      <Badge variant={item.published ? "default" : "secondary"}>{item.type}</Badge>
                      {item.featured && <Badge variant="outline">Featured</Badge>}
                    </div>
                    <p className="text-xs text-emerald-700/70">{item.category} · {new Date(item.updatedAt).toLocaleString()}</p>
                  </div>
                   {!readOnly && (
                     <div className="flex gap-2">
                       <Button size="sm" variant="outline" className="border-emerald-200 text-emerald-800 hover:bg-emerald-50" onClick={() => { setEditingId(item.id); setForm(toFormState(item)); }}>
                         <Pencil className="mr-2 h-4 w-4" /> Edit
                       </Button>
                       <Button size="sm" variant="destructive" onClick={async () => await deleteMutation.mutateAsync({ id: item.id })}>
                         <Trash2 className="mr-2 h-4 w-4" /> Delete
                       </Button>
                     </div>
                   )}
                 </div>
                <p className="text-sm text-emerald-900/80 line-clamp-3">{item.summary}</p>
                {item.imageUrl && <img src={item.imageUrl} alt={item.title} className="h-36 w-full rounded-md object-cover" />}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-emerald-100 shadow-sm">
          <CardHeader>
            <CardTitle>Events</CardTitle>
            <CardDescription>{grouped.events.length} published or draft items</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {grouped.events.length === 0 ? (
              <p className="text-sm text-emerald-700/70">No events yet.</p>
            ) : grouped.events.map((item) => (
              <div key={item.id} className="rounded-lg border p-4 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-emerald-900">{item.title}</h3>
                      <Badge variant={item.published ? "default" : "secondary"}>event</Badge>
                      {item.featured && <Badge variant="outline">Featured</Badge>}
                    </div>
                    <p className="text-xs text-emerald-700/70">{item.eventDate || "Date TBA"} · {item.location || "Location TBA"}</p>
                  </div>
                   {!readOnly && (
                     <div className="flex gap-2">
                       <Button size="sm" variant="outline" className="border-emerald-200 text-emerald-800 hover:bg-emerald-50" onClick={() => { setEditingId(item.id); setForm(toFormState(item)); }}>
                         <Pencil className="mr-2 h-4 w-4" /> Edit
                       </Button>
                       <Button size="sm" variant="destructive" onClick={async () => await deleteMutation.mutateAsync({ id: item.id })}>
                         <Trash2 className="mr-2 h-4 w-4" /> Delete
                       </Button>
                     </div>
                   )}
                 </div>
                <p className="text-sm text-emerald-900/80 line-clamp-3">{item.summary}</p>
                {item.imageUrl && <img src={item.imageUrl} alt={item.title} className="h-36 w-full rounded-md object-cover" />}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {!readOnly && (
        <div className="flex items-center gap-2 text-xs text-emerald-700/70">
          <Upload className="h-4 w-4" />
          Uploaded images are stored in managed storage and saved as URLs.
        </div>
      )}
    </div>
  );
}

