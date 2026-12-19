import { Button as HeroButton } from "@heroui/react";

export default function Button({
  children,
  variant = "primary",
  className = "",
  onClick,
  onPress,
  ...props
}) {
  const variants = {
    primary: "primary",
    secondary: "outline",
    accent: "primary",
    danger: "danger",
  };
  return (
    <HeroButton
      variant={variants[variant] || "primary"}
      className={`${variant === "accent" ? "bg-amber-400 text-slate-950 hover:bg-amber-300" : ""} min-h-11 ${className}`}
      onPress={onPress || onClick}
      {...props}
    >
      {children}
    </HeroButton>
  );
}
