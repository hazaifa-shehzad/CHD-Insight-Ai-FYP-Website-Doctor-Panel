import { FiCpu, FiLayers, FiTag } from "react-icons/fi";
import type { ModelInformation } from "@/features/results/types/result.types";
import { formatResultDate } from "@/features/results/utils/result.utils";

interface ModelInformationCardProps {
  model: ModelInformation;
}

export function ModelInformationCard({ model }: ModelInformationCardProps) {
  return (
    <section
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      aria-labelledby="model-information-title"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <FiCpu className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="model-information-title"
            className="text-lg font-semibold text-foreground"
          >
            Model information
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Traceability metadata for this prediction
          </p>
        </div>
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-muted/25 p-4">
          <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <FiCpu className="size-3.5" aria-hidden="true" />
            Model
          </dt>
          <dd className="mt-2 text-sm font-semibold text-foreground">
            {model.name}
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-muted/25 p-4">
          <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <FiTag className="size-3.5" aria-hidden="true" />
            Version
          </dt>
          <dd className="mt-2 text-sm font-semibold text-foreground">
            {model.version}
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-muted/25 p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Preprocessing
          </dt>
          <dd className="mt-2 text-sm font-semibold text-foreground">
            {model.preprocessingVersion}
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-muted/25 p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Class mapping
          </dt>
          <dd className="mt-2 text-sm font-semibold text-foreground">
            {model.classMappingVersion ?? "Recorded by active model"}
          </dd>
        </div>
      </dl>

      <div className="mt-4 rounded-xl border border-border bg-muted/25 p-4">
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <FiLayers className="size-3.5" aria-hidden="true" />
          Supported outputs
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {model.supportedClasses.length > 0 ? (
            model.supportedClasses.map((supportedClass) => (
              <span
                key={supportedClass}
                className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground"
              >
                {supportedClass}
              </span>
            ))
          ) : (
            <span className="text-xs text-muted-foreground">
              Supported classes were not supplied.
            </span>
          )}
        </div>
      </div>

      {model.deployedAt ? (
        <p className="mt-4 text-xs text-muted-foreground">
          Model record date: {formatResultDate(model.deployedAt)}
        </p>
      ) : null}

      {model.evaluationNote ? (
        <p className="mt-4 text-xs leading-5 text-muted-foreground">
          {model.evaluationNote}
        </p>
      ) : null}
    </section>
  );
}
