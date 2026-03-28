export function ChatBubblesLogo({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="80"
      height="72"
      viewBox="0 0 80 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <ellipse cx="50" cy="26" rx="22" ry="18" fill="#F64C63" fillOpacity="0.88" />
      <ellipse cx="32" cy="40" rx="26" ry="20" fill="#F64C63" />
    </svg>
  );
}
