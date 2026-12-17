import { useState, type ChangeEvent, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";

import { PageHeader, Panel, noindexHead } from "@/components/app/AppUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiPost } from "@/lib/api";

export const Route = createFileRoute("/dashboard/products/new")({
  head: () => noindexHead("Add Product — TAGVERIS Dashboard", "Register a new product and assign a tag."),
  component: NewProductPage,
});

function NewProductPage() {
  const navigate = useNavigate();
  const [images, setImages] = useState<string[]>([]);
  const [tagType, setTagType] = useState("qr");
  const [busy, setBusy] = useState(false);

  function onFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 6 - images.length);
    setImages((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
    e.target.value = "";
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const response = await apiPost<{ product: { id: string; public_code: string } }>("/api/products", {
        name: form.get("name"),
        sku: form.get("sku"),
        category: form.get("category"),
        batch_number: form.get("batch"),
        manufactured_on: form.get("manufactured_on"),
        description: form.get("description"),
      });
      try {
        await apiPost(`/api/products/${response.product.id}/dpp`, {
          origin_country: form.get("origin"),
          composition: form.get("composition"),
          manufactured_on: form.get("manufactured_on"),
          batch_number: form.get("batch"),
        });
        await apiPost("/api/tags", { product_id: response.product.id, tag_type: tagType });
        toast.success(`Product created and ${tagType.toUpperCase()} tag assigned.`);
      } catch (tagError) {
        toast.warning("Product created, but the tag could not be assigned.", {
          description: tagError instanceof Error ? tagError.message : "You can assign a tag from the product later.",
        });
      }
      await navigate({ to: "/dashboard/products/$productId", params: { productId: response.product.id } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Product could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Add new product"
        description="Create a digital identity for a product and link it to a tag."
        actions={
          <Button asChild variant="outline">
            <Link to="/dashboard/products">Cancel</Link>
          </Button>
        }
      />
      <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Panel title="Product details">
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="name">Product name</Label>
                <Input id="name" name="name" required placeholder="e.g. Weekender Travel Bag — Cognac" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sku">SKU</Label>
                <Input id="sku" name="sku" placeholder="HC-WKD-COG" className="font-mono" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input id="category" name="category" placeholder="Bags" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="origin">Country of origin</Label>
                <Input id="origin" name="origin" placeholder="Portugal" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manufactured_on">Manufactured on</Label>
                <Input id="manufactured_on" name="manufactured_on" type="date" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="batch">Batch / lot</Label>
                <Input id="batch" name="batch" placeholder="HC-2026-11-A" className="font-mono" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="composition">Composition / materials</Label>
                <Textarea id="composition" name="composition" rows={2} placeholder="e.g. 100% full-grain leather" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" rows={4} placeholder="Materials, care instructions, warranty…" />
              </div>
            </div>
          </Panel>

          <Panel title="Product images">
            <div className="p-5">
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {images.map((src, i) => (
                  <div key={src} className="relative aspect-square overflow-hidden rounded-lg border">
                    <img src={src} alt={`Product image ${i + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((x) => x !== src))}
                      className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-background/90 shadow"
                      aria-label="Remove image"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {images.length < 6 && (
                  <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-muted-foreground hover:border-teal-strong hover:text-teal-strong">
                    <ImagePlus className="h-5 w-5" />
                    <span className="text-xs">Add</span>
                    <input type="file" accept="image/*" multiple className="sr-only" onChange={onFiles} />
                  </label>
                )}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">Up to 6 images. Previews stay in your browser and are not uploaded.</p>
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Tag assignment">
            <div className="space-y-5 p-5">
              <div className="space-y-2">
                <Label htmlFor="tag-type">Tag type</Label>
                <Select value={tagType} onValueChange={setTagType}>
                  <SelectTrigger id="tag-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nfc">NFC</SelectItem>
                    <SelectItem value="qr">QR</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <p className="text-xs text-muted-foreground">A new unique tag identifier will be generated and linked to this product when it is saved.</p>
            </div>
          </Panel>
          <Panel title="Publishing">
            <div className="space-y-3 p-5">
              <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? "Saving product…" : "Register product"}</Button>

            </div>
          </Panel>
        </div>
      </form>
    </>
  );
}
