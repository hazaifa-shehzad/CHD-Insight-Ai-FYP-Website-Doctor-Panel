"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FiArrowLeft, FiArrowRight, FiFileText, FiImage } from "react-icons/fi";
import { toast } from "sonner";

import { useUltrasoundImages } from "@/features/doctor/ultrasound-images/hooks/use-ultrasound-images";
import { UltrasoundImagesScreen } from "@/features/doctor/ultrasound-images/components/ultrasound-images-screen";
import { SupportingDocumentsScreen } from "./supporting-documents-screen";

export function UploadsScreen({
  caseId,
  initialTab = "images",
}: {
  caseId: string;
  initialTab?: "images" | "documents";
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"images" | "documents">(initialTab);
  const images = useUltrasoundImages(caseId);
  const imageCount = images.data?.data.length ?? 0;
  const base = `/doctor/cases/${encodeURIComponent(caseId)}`;

  return (
    <main className="min-w-0 space-y-6">
      <header>
        <p className="text-sm font-semibold text-primary">Case uploads</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          Upload case files
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          AI input images and clinical-reference documents are stored
          separately.
        </p>
      </header>
      <div className="grid grid-cols-2 rounded-xl border border-border bg-muted/40 p-1">
        <button
          type="button"
          onClick={() => setTab("images")}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold ${tab === "images" ? "bg-card text-primary shadow-sm" : "text-muted-foreground"}`}
        >
          <FiImage aria-hidden="true" /> Ultrasound Images
        </button>
        <button
          type="button"
          onClick={() => setTab("documents")}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold ${tab === "documents" ? "bg-card text-primary shadow-sm" : "text-muted-foreground"}`}
        >
          <FiFileText aria-hidden="true" /> Supporting Documents
        </button>
      </div>
      {tab === "images" ? (
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">
            Ultrasound Images — Used for AI Analysis
          </h2>
          <UltrasoundImagesScreen caseId={caseId} />
        </div>
      ) : (
        <SupportingDocumentsScreen caseId={caseId} />
      )}
      <footer className="sticky bottom-3 z-20 flex flex-col gap-3 rounded-xl border border-border bg-background/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={() => router.push(`${base}/clinical-data`)}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold"
        >
          <FiArrowLeft aria-hidden="true" /> Back
        </button>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => {
              toast.success("Uploads saved as draft");
              router.push(base);
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border px-4 text-sm font-semibold"
          >
            Save as draft
          </button>
          <button
            type="button"
            disabled={imageCount < 1 || images.isFetching}
            onClick={() => router.push(`${base}/review`)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            Continue to review <FiArrowRight aria-hidden="true" />
          </button>
        </div>
      </footer>
    </main>
  );
}
