"use client";
import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner"

const Toaster = ({
  ...props
}) => {
  const { theme = "system" } = useTheme()

  return (
    (<Sonner
      theme={theme}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:rounded-3xl group-[.toaster]:border-2 group-[.toaster]:border-grape/40 group-[.toaster]:bg-white group-[.toaster]:px-5 group-[.toaster]:py-4 group-[.toaster]:text-base group-[.toaster]:font-bold group-[.toaster]:text-ink group-[.toaster]:shadow-[0_0_0_6px_rgba(138,79,255,0.10),0_18px_45px_-12px_rgba(138,79,255,0.55)]",
          title: "group-[.toast]:text-base group-[.toast]:font-black",
          description: "group-[.toast]:text-sm group-[.toast]:text-ink/60",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props} />)
  );
}

export { Toaster }