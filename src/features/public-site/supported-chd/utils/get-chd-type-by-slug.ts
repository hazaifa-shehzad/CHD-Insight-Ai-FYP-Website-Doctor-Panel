import { CHD_TYPES } from "@/features/supported-chd/constants/chd-types.constants";
import type {
  CHDType,
  CHDTypeSlug,
} from "@/features/supported-chd/types/chd-type.types";

export function getChdTypeBySlug(slug: CHDTypeSlug): CHDType {
  const chdType = CHD_TYPES.find((item) => item.slug === slug);

  if (!chdType) {
    throw new Error(`Unsupported CHD type slug: ${slug}`);
  }

  return chdType;
}
