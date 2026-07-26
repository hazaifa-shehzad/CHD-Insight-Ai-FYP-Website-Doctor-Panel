import { LuFileImage, LuImage, LuShieldCheck } from "react-icons/lu";
import {
  MAX_ULTRASOUND_IMAGE_COUNT,
  MAX_ULTRASOUND_IMAGE_SIZE_BYTES,
  MIN_ULTRASOUND_IMAGE_HEIGHT,
  MIN_ULTRASOUND_IMAGE_WIDTH,
  formatFileSize,
} from "@/features/ultrasound-images/constants/upload.constants";

export function SupportedFormatsInfo() {
  const items = [
    {
      icon: LuFileImage,
      title: "Supported formats",
      description: "Any browser-readable image format (temporary demo mode)",
    },
    {
      icon: LuImage,
      title: "Technical limits",
      description: `${formatFileSize(MAX_ULTRASOUND_IMAGE_SIZE_BYTES)} per image, minimum ${MIN_ULTRASOUND_IMAGE_WIDTH} × ${MIN_ULTRASOUND_IMAGE_HEIGHT}px`,
    },
    {
      icon: LuShieldCheck,
      title: "Case limit",
      description: `Up to ${MAX_ULTRASOUND_IMAGE_COUNT} images before analysis`,
    },
  ];

  return (
    <div
      className="grid gap-3 sm:grid-cols-3"
      aria-label="Supported ultrasound image requirements"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.title}
            className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-3"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background text-primary ring-1 ring-border">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {item.title}
              </p>
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                {item.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
