import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost";
};

export function Button({
  className = "",
  variant = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-[10px] px-8 py-3 text-[15px] font-medium transition-opacity disabled:opacity-50";
  const styles =
    variant === "primary"
      ? "bg-[#F64C63] text-white hover:opacity-95"
      : "bg-transparent text-[#666666] hover:bg-black/[0.04]";
  return (
    <button type={type} className={`${base} ${styles} ${className}`} {...props} />
  );
}
