import type { ReactNode } from "react";

type Props = {
  className?: string;
};

function Icone({ className, children }: Props & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function Check({ className }: Props) {
  return (
    <Icone className={className}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Icone>
  );
}

export function Cadeado({ className }: Props) {
  return (
    <Icone className={className}>
      <rect x="5" y="11" width="14" height="10" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Icone>
  );
}

export function Voltar({ className }: Props) {
  return (
    <Icone className={className}>
      <path d="M15 5l-7 7 7 7" />
    </Icone>
  );
}
