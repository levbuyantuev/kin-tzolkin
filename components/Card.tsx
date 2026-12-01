import type { ReactNode } from "react";
import type { SealColor } from "@/lib/oracle";

interface CardProps {
  title: string;
  /** Цвет печати: задаёт акцент карточки. */
  color?: SealColor;
  actions?: ReactNode;
  children: ReactNode;
}

export default function Card({ title, color, actions, children }: CardProps) {
  return (
    <section className="card" data-color={color}>
      <div className="card-head">
        <h2>{title}</h2>
        {actions && <div className="card-actions">{actions}</div>}
      </div>
      {children}
    </section>
  );
}
