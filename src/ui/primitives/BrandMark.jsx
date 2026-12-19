export function BrandMark({ className = "h-7 w-7" }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="9"
        className="fill-white/10 stroke-white/25"
        strokeWidth="1.25"
      />
      <path
        d="M18 7C13.8 10.6 11.5 14.4 11.5 19.2V27H24.5V19.2C24.5 14.4 22.2 10.6 18 7Z"
        className="stroke-[#E5B869]"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="18.5" r="2.6" className="fill-[#2DD4BF]" />
      <path
        d="M18 21.1V27"
        className="stroke-[#2DD4BF]"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
