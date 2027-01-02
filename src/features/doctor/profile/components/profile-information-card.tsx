import {
  FiBriefcase,
  FiCalendar,
  FiMail,
  FiPhone,
  FiShield,
} from "react-icons/fi";
import type { DoctorProfile } from "@/features/doctor/profile/types/profile.types";
import {
  formatProfileDate,
  getDoctorDisplayName,
  getDoctorInitials,
} from "@/features/doctor/profile/utils/profile.utils";

interface ProfileInformationCardProps {
  profile: DoctorProfile;
}

export function ProfileInformationCard({
  profile,
}: ProfileInformationCardProps) {
  const items = [
    { label: "Email", value: profile.email, icon: FiMail },
    { label: "Phone", value: profile.phoneNumber, icon: FiPhone },
    { label: "Institution", value: profile.institution, icon: FiBriefcase },
    { label: "License", value: profile.medicalLicenseNumber, icon: FiShield },
    {
      label: "Member since",
      value: formatProfileDate(profile.joinedAt),
      icon: FiCalendar,
    },
  ] as const;
  return (
    <section
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      aria-labelledby="profile-overview-title"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div
          className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary"
          aria-hidden="true"
        >
          {getDoctorInitials(profile)}
        </div>
        <div className="min-w-0 flex-1">
          <h2
            id="profile-overview-title"
            className="mt-1 text-2xl font-semibold text-card-foreground wrap-anywhere"
          >
            {getDoctorDisplayName(profile)}
          </h2>
          {profile.title ? (
            <p className="mt-1 text-sm font-medium text-foreground">
              {profile.title}
            </p>
          ) : null}
          {profile.specialization ? (
            <p className="mt-1 text-sm text-muted-foreground">
              {profile.specialization}
            </p>
          ) : null}
        </div>
      </div>
      <dl className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex gap-3 rounded-lg bg-muted/60 p-3.5"
            >
              <Icon
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <dt className="text-sm font-medium text-muted-foreground">
                  {item.label}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground wrap-anywhere">
                  {item.value || (
                    <span className="font-normal text-muted-foreground">
                      Not provided
                    </span>
                  )}
                </dd>
              </div>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
