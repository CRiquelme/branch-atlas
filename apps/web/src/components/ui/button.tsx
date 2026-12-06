import type { ButtonHTMLAttributes } from "react";
import type { ButtonVariant } from "../../types/index.js";

export function Button({
  variant = "default",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      className={`button button-${variant} ${className}`}
      {...props}
    />
  );
}
