import type { FC } from "react";

export const FactCheckNotice: FC<{ checks: string[] }> = ({ checks }) =>
  checks.length ? (
    <details open>
      <summary>Check these details</summary>
      <ul>
        {checks.map((check) => (
          <li key={check}>{check}</li>
        ))}
      </ul>
    </details>
  ) : null;
