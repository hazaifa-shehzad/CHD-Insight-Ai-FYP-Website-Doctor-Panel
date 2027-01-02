import { CONTACT_CHANNELS } from "@/features/contact/constants/contact.constants";

export function ContactInformation() {
  return (
    <section aria-labelledby="contact-information-title">
      <h2
        id="contact-information-title"
        className="text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-4xl"
      >
        Pick the right topic
      </h2>
      <p className="mt-4 text-lg leading-8">
        Selecting the most relevant enquiry type helps route the message
        according to its purpose and required response.
      </p>
      <div className="mt-10 space-y-8">
        {CONTACT_CHANNELS.map((channel) => (
          <article key={channel.title}>
            <h3 className="text-xl font-semibold tracking-[-0.01em]">
              {channel.title}
            </h3>
            <p className="mt-1 leading-7">{channel.description}</p>
            <p className="mt-1 leading-7 text-muted-foreground">
              {channel.action}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
