type SidebarIconProps = {
  src: string;
  active?: boolean;
};

export default function SidebarIcon({
  src,
  active = false,
}: SidebarIconProps) {
  return (
    <div aria-hidden="true" className="relative h-7 w-7">
      <span
        className="cf-sidebar-icon relative block h-full w-full transition-all duration-300 group-hover:scale-110"
        data-active={active || undefined}
        style={{
          WebkitMaskImage: `url(${src})`,
          maskImage: `url(${src})`,
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center",
          WebkitMaskSize: "contain",
          maskSize: "contain",
        }}
      />
    </div>
  );
}
