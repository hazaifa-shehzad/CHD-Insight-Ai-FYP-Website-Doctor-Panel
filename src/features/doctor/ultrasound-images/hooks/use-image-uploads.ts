"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { uncertainWrite } from "@/features/cases/utils/case-errors";
import {
  fileError,
  useCaseFileMutation,
} from "@/features/doctor/case-files/hooks/use-case-file-mutation";
import { fileChecksum } from "@/features/doctor/case-files/utils/file-content";
import { ApiError } from "@/lib/api-error";
import { ultrasoundImagesApi } from "../api/ultrasound-images.api";
import type {
  PendingUltrasoundImage,
  UltrasoundImageValidationError,
  UploadRequirements,
  UploadUltrasoundImageVariables,
} from "../types/ultrasound-image.types";
import { validateUltrasoundImage } from "../utils/validate-ultrasound-image";
import {
  ultrasoundImagesQuery,
  ultrasoundImagesQueryKey,
} from "./use-ultrasound-images";

/** Sending the same file again cannot change these answers. */
const FINAL_REFUSALS = [403, 404, 409, 413, 415, 422];

/** Is this file on the server? Read again, because the reply to the write was lost. */
export function useFindStoredImage(caseId: string) {
  const client = useQueryClient();
  return async (
    checksum: string | undefined,
  ): Promise<"stored" | "absent" | "unknown"> => {
    // The server may still be finishing the request that lost its reply.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    try {
      const images = await client.fetchQuery({
        ...ultrasoundImagesQuery(caseId),
        staleTime: 0,
      });
      return checksum && images.some((image) => image.checksum === checksum)
        ? "stored"
        : "absent";
    } catch {
      return "unknown";
    }
  };
}

/**
 * Uploads one file at a time. A file leaves this list only when the server's own
 * list holds it, or when the doctor dismisses it.
 */
export function useImageUploads(caseId: string) {
  const client = useQueryClient();
  const upload = useCaseFileMutation(
    caseId,
    ultrasoundImagesQueryKey(caseId),
    (input: UploadUltrasoundImageVariables) =>
      ultrasoundImagesApi.upload(caseId, input),
  );
  const findStored = useFindStoredImage(caseId);
  const [items, setItems] = useState<PendingUltrasoundImage[]>([]);
  const jobs = useRef(new Map<string, AbortController>());
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    const running = jobs.current;
    return () => running.forEach((job) => job.abort());
  }, []);

  const update = (id: string, changes: Partial<PendingUltrasoundImage>) =>
    setItems((current) =>
      current.map((item) =>
        item.clientId === id ? { ...item, ...changes } : item,
      ),
    );
  const drop = (id: string) =>
    setItems((current) => current.filter((item) => item.clientId !== id));
  const fail = (
    id: string,
    error: UltrasoundImageValidationError,
    canRetry = false,
  ) => update(id, { status: "error", progress: 0, canRetry, errors: [error] });

  async function settle(
    id: string,
    checksum: string | undefined,
    cancelled: boolean,
  ) {
    const found = await findStored(checksum);
    if (found === "stored") {
      drop(id);
      toast.info(
        cancelled
          ? "The image was already saved before you cancelled. Remove it below if you don't need it."
          : "The connection dropped, but the image was saved.",
      );
    } else if (found === "unknown") {
      update(id, { status: "unconfirmed", progress: 0 });
    } else if (cancelled) {
      drop(id);
    } else {
      fail(
        id,
        {
          code: "rejected",
          message:
            "The upload did not finish and the image is not on this case.",
        },
        true,
      );
    }
  }

  async function process(
    { clientId: id, file }: PendingUltrasoundImage,
    rules: UploadRequirements,
    signal: AbortSignal,
  ) {
    if (signal.aborted) return;
    update(id, { status: "validating", errors: [], canRetry: false });
    const { error: invalid, ...size } = await validateUltrasoundImage(
      file,
      rules,
    );
    const checksum = invalid ? undefined : await fileChecksum(file);
    if (signal.aborted) return;
    if (invalid) {
      update(id, size);
      return fail(id, invalid);
    }
    const stored = client.getQueryData(ultrasoundImagesQuery(caseId).queryKey);
    if (checksum && stored?.some((image) => image.checksum === checksum))
      return fail(id, {
        code: "duplicate_file",
        message: "This image is already on this case.",
      });

    update(id, { ...size, status: "uploading", progress: 0 });
    try {
      await upload.mutateAsync({
        file,
        signal,
        onProgress: (progress) => update(id, { progress }),
      });
      drop(id);
    } catch (error) {
      if (uncertainWrite(error)) return settle(id, checksum, signal.aborted);
      fail(
        id,
        { code: "rejected", message: fileError(error) },
        error instanceof ApiError &&
          !FINAL_REFUSALS.includes(error.status ?? 0),
      );
    }
  }

  function start(item: PendingUltrasoundImage, rules: UploadRequirements) {
    const job = new AbortController();
    jobs.current.set(item.clientId, job);
    queue.current = queue.current
      .then(() => process(item, rules, job.signal))
      .catch(() =>
        fail(item.clientId, {
          code: "rejected",
          message: "The image could not be prepared.",
        }),
      )
      .finally(() => {
        if (jobs.current.get(item.clientId) === job)
          jobs.current.delete(item.clientId);
      });
  }

  return {
    items,
    running: items.some((item) =>
      ["queued", "validating", "uploading"].includes(item.status),
    ),
    add(files: File[], rules: UploadRequirements) {
      const added = files.map((file): PendingUltrasoundImage => ({
        clientId: crypto.randomUUID(),
        file,
        status: "queued",
        progress: 0,
        errors: [],
      }));
      setItems((current) => [...current, ...added]);
      added.forEach((item) => start(item, rules));
    },
    retry(item: PendingUltrasoundImage, rules: UploadRequirements) {
      if (jobs.current.has(item.clientId)) return;
      update(item.clientId, { status: "queued", errors: [], canRetry: false });
      start(item, rules);
    },
    /** Look at the server's list again after a lost reply. Sends nothing. */
    async recheck(item: PendingUltrasoundImage) {
      update(item.clientId, { status: "validating" });
      await settle(item.clientId, await fileChecksum(item.file), false);
    },
    dismiss(item: PendingUltrasoundImage) {
      jobs.current.get(item.clientId)?.abort();
      // A file on its way must first be looked up on the server.
      if (item.status !== "uploading") drop(item.clientId);
    },
  };
}
