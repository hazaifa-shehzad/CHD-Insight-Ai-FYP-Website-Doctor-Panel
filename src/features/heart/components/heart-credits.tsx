interface HeartCreditsProps {
  readonly className?: string;
  readonly linkClassName?: string;
}

/** Must stay on every page that shows the 3D heart. */
export function HeartCredits({
  className = "",
  linkClassName = "",
}: HeartCreditsProps) {
  const link = `underline underline-offset-4 ${linkClassName}`;

  return (
    <p className={className}>
      The 3D heart is an illustration built on adult anatomy. It is not patient
      data and not a fetal heart. Based on the{" "}
      <a href="https://humanatlas.io/3d-reference-library" className={link}>
        HuBMAP Human Reference Atlas
      </a>{" "}
      heart by Kristen Browne and Heidi Schlehlein (Visible Human data),{" "}
      <a href="https://creativecommons.org/licenses/by/4.0/" className={link}>
        CC BY 4.0
      </a>
      , with vessels, blood flow and defects added for this project.
    </p>
  );
}
