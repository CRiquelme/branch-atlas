import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary";
};

export function Button({
  variant = "default",
  className = "",
  ...props
}: Props) {
  return (
    <button className={`button button-${variant} ${className}`} {...props} />
  );
}
