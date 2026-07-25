import type { IconType } from "react-icons";
import { FiActivity, FiClock, FiHeart, FiMessageSquare } from "react-icons/fi";

import { CONTACT_CHANNELS } from "@/features/contact/constants/contact.constants";
import type { ContactChannel } from "@/features/contact/types/contact.types";

const channelIcons: Record<ContactChannel["icon"], IconType> = {
  message: FiMessageSquare,
  research: FiActivity,
  clinical: FiHeart,
  clock: FiClock,
};

export function ContactInformation() {
  return (
    <section aria-labelledby="contact-information-title">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Enquiry routes</p>
      <h2 id="contact-information-title" className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
        Direct your message to the right context
      </h2>
      <p className="mt-4 leading-7 text-muted-foreground">
        Selecting the most relevant enquiry type helps route the message according
        to its purpose and required response.
      </p>

      <div className="mt-7 divide-y divide-border border-y border-border">
        {CONTACT_CHANNELS.map((channel) => {
          const Icon = channelIcons[channel.icon];

          return (
            <article key={channel.title} className="flex items-start gap-4 py-5">
              <span className="flex size-10 shrink-0 items-center justify-center bg-primary/10 text-primary">
                <Icon aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold text-foreground">{channel.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{channel.description}</p>
                <p className="mt-2 text-sm font-medium text-primary">{channel.action}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
