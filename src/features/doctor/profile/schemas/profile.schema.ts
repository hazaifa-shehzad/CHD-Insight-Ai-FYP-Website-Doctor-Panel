import { z } from "zod";

/** Control characters and broken text are refused by the server. */
const refused = /[\p{Cc}\p{Cs}]/u;
// The server counts characters, not UTF-16 units.
const size = (value: string) => [...value].length;

const line = (label: string, maxLength: number) =>
  z
    .string()
    .refine((value) => size(value) <= maxLength, {
      error: `${label} must be ${maxLength} characters or fewer.`,
    })
    .refine((value) => !refused.test(value), {
      error: `${label} contains characters that cannot be saved.`,
    });

const name = (label: string) =>
  line(label, 100).refine((value) => value !== "", {
    error: `${label} is required.`,
  });

/** The same limits as the server. Only the name is required. */
export const profileSchema = z.object({
  firstName: name("First name"),
  lastName: name("Last name"),
  title: line("Professional title", 100),
  specialization: line("Specialization", 150),
  medicalLicenseNumber: line("Medical license number", 100),
  institution: line("Institution", 250),
  phoneNumber: line("Phone number", 40),
});

const FULL_NAME_LIMIT = 200;

export type ProfileFormValues = z.infer<typeof profileSchema>;
export type ProfileField = keyof ProfileFormValues;
export type ProfileChanges = Partial<ProfileFormValues>;
export type ProfileErrors = Partial<Record<ProfileField, string>>;

export const PROFILE_FIELDS = Object.keys(
  profileSchema.shape,
) as ProfileField[];

/** Checks the edited fields only, so an old stored value never blocks another edit. */
export function findProfileErrors(
  changes: ProfileChanges,
  saved: ProfileFormValues,
): ProfileErrors {
  const errors: ProfileErrors = {};
  for (const field of PROFILE_FIELDS) {
    const value = changes[field];
    if (value === undefined) continue;
    const result = profileSchema.shape[field].safeParse(value);
    if (!result.success) errors[field] = result.error.issues[0].message;
  }
  const { firstName, lastName } = { ...saved, ...changes };
  const edited =
    changes.lastName !== undefined
      ? "lastName"
      : changes.firstName !== undefined
        ? "firstName"
        : undefined;
  if (
    edited &&
    !errors.firstName &&
    !errors.lastName &&
    size(`${firstName} ${lastName}`.trim()) > FULL_NAME_LIMIT
  )
    errors[edited] =
      `First and last name together must be ${FULL_NAME_LIMIT} characters or fewer.`;
  return errors;
}
