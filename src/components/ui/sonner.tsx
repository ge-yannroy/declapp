import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="bottom-center"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:!bg-ge-inverse-surface group-[.toaster]:!text-ge-inverse-on-surface group-[.toaster]:!border-ge-inverse-surface group-[.toaster]:shadow-lg [&_svg]:!text-ge-inverse-on-surface",
          description: "group-[.toast]:!text-ge-inverse-on-surface/80",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
          closeButton: "group-[.toast]:!bg-ge-inverse-surface group-[.toast]:!text-ge-inverse-on-surface group-[.toast]:!border-ge-inverse-on-surface/30",
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
