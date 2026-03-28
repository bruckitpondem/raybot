import type { InputHTMLAttributes } from "react";

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-[10px] border border-black/[0.1] bg-white px-4 py-3 text-[15px] text-[#171717] outline-none placeholder:text-[#999999] focus:border-[#F64C63]/50 disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}
