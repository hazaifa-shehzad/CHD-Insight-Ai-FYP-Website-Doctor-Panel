"use client";
import { useState } from "react";
import { LuEye, LuReplace, LuTrash2 } from "react-icons/lu";
import { UltrasoundImagePreview } from "@/features/ultrasound-images/components/ultrasound-image-preview";
import { ULTRASOUND_VIEW_OPTIONS, formatFileSize } from "@/features/ultrasound-images/constants/upload.constants";
import type { UltrasoundImageRecord } from "@/features/ultrasound-images/types/ultrasound-image.types";

type ConfirmInput = { cardiacView: UltrasoundImageRecord["cardiacView"]; fetalCardiacUltrasoundConfirmed: boolean; deIdentificationConfirmed: boolean; qualityConfirmed: boolean };
interface UploadedImagesGridProps { images: UltrasoundImageRecord[]; onView: (image: UltrasoundImageRecord) => void; onReplace: (image: UltrasoundImageRecord) => void; onRemove: (image: UltrasoundImageRecord) => void; onConfirm?: (image: UltrasoundImageRecord, input: ConfirmInput) => void; readOnly?: boolean; }

function getImageStatusLabel(image: UltrasoundImageRecord): string {
  if (image.technicalValidationStatus === "FAILED") return "Technical validation failed";
  if (image.technicalValidationStatus !== "PASSED") return "Technical validation pending";
  if (image.cardiacView === "UNKNOWN_OR_UNSUPPORTED") return "Unsupported";
  if (image.clinicalValidationStatus === "BACKEND_VALIDATED") return "Backend validated";
  if (image.clinicalValidationStatus === "CLINICIAN_CONFIRMED") return "Clinician confirmed";
  if (image.clinicalValidationStatus === "REJECTED") return "Rejected";
  return "Clinical confirmation required";
}

export function UploadedImagesGrid({ images, onView, onReplace, onRemove, onConfirm, readOnly = false }: UploadedImagesGridProps) {
  if (!images.length) return <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center"><p className="text-sm font-semibold text-foreground">No ultrasound images uploaded</p><p className="mt-1 text-sm text-muted-foreground">Add an image, then confirm its supported fetal cardiac view.</p></div>;
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{images.map((image) => { const viewLabel = ULTRASOUND_VIEW_OPTIONS.find((option) => option.value === image.cardiacView)?.label ?? "Unknown or unsupported"; return <article key={image.id} className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm"><button type="button" onClick={() => onView(image)} className="relative block w-full" aria-label={`View ${image.safeDisplayName}`}><UltrasoundImagePreview src={image.url} alt={image.safeDisplayName} className="aspect-[4/3]" /><span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100"><span className="flex size-10 items-center justify-center rounded-full bg-background/90"><LuEye className="size-5" /></span></span></button><div className="space-y-4 p-4"><div><p className="truncate text-sm font-semibold text-foreground">{image.safeDisplayName}</p><p className="mt-1 text-xs text-muted-foreground">{viewLabel} · {formatFileSize(image.fileSize)} · {image.width} × {image.height}px</p><p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-300">{getImageStatusLabel(image)}</p></div>{!readOnly && onConfirm && image.clinicalValidationStatus === "CONFIRMATION_REQUIRED" ? <ImageConfirmation image={image} onConfirm={onConfirm} /> : null}{!readOnly ? <div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => onReplace(image)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold"><LuReplace className="size-4" />Replace</button><button type="button" onClick={() => onRemove(image)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-destructive/30 px-3 text-sm font-semibold text-destructive"><LuTrash2 className="size-4" />Remove</button></div> : null}</div></article>; })}</div>;
}

function ImageConfirmation({ image, onConfirm }: { image: UltrasoundImageRecord; onConfirm: NonNullable<UploadedImagesGridProps["onConfirm"]> }) {
  const [cardiacView, setCardiacView] = useState(image.cardiacView);
  const [confirmed, setConfirmed] = useState({ fetalCardiacUltrasoundConfirmed: false, deIdentificationConfirmed: false, qualityConfirmed: false });
  const ready = cardiacView !== "UNKNOWN_OR_UNSUPPORTED" && Object.values(confirmed).every(Boolean);
  return <div className="space-y-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3"><p className="text-xs font-semibold text-foreground">Clinical confirmation required</p><select value={cardiacView} onChange={(event) => setCardiacView(event.target.value as UltrasoundImageRecord["cardiacView"])} className="min-h-10 w-full rounded-lg border border-border bg-background px-2 text-sm"><option value="UNKNOWN_OR_UNSUPPORTED">Unknown or unsupported</option>{ULTRASOUND_VIEW_OPTIONS.filter((option) => option.value !== "UNKNOWN_OR_UNSUPPORTED").map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>{(Object.keys(confirmed) as Array<keyof typeof confirmed>).map((key) => <label key={key} className="flex items-start gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={confirmed[key]} onChange={(event) => setConfirmed((current) => ({ ...current, [key]: event.target.checked }))} />{key === "fetalCardiacUltrasoundConfirmed" ? "Fetal cardiac ultrasound confirmed" : key === "deIdentificationConfirmed" ? "No direct identifiers are visible" : "Image quality is suitable for review"}</label>)}<button type="button" disabled={!ready} onClick={() => onConfirm(image, { cardiacView, ...confirmed })} className="min-h-10 w-full rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">Confirm image</button></div>;
}
