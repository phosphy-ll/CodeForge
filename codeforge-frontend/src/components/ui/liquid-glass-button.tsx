type LiquidGlassButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  disabled?: boolean;
};

export default function LiquidGlassButton({
  children,
  onClick,
  type = "button",
  className = "",
  disabled = false,
}: LiquidGlassButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={[
        "cf-primary-action inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm transition",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      ].join(" ")}
    >
      <span className="inline-flex items-center justify-center gap-1">{children}</span>
    </button>
  );
}
