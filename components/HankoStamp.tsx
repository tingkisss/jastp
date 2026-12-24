type HankoStampProps = {
  label?: string;
  sub?: string;
  size?: number;
  className?: string;
};


export default function HankoStamp({ label = "確", sub, size = 76, className = "" }: HankoStampProps) {
  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center hanko hanko-crack ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span className="font-display leading-none" style={{ fontSize: size * 0.42 }}>
        {label}
      </span>
      {sub && (
        <span className="mt-0.5 font-mono uppercase tracking-[0.2em]" style={{ fontSize: size * 0.1 }}>
          {sub}
        </span>
      )}
    </div>
  );
}
