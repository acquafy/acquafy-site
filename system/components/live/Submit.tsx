"use client";
import { useFormStatus } from "react-dom";
import { useT } from "@/components/providers/LangProvider";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";

/** Submit button of a server-action form: the kit's Button, busy while the action runs. */
export function Submit({
  children,
  variant = "primary",
  size = "md",
  className,
}: {
  children?: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}) {
  const T = useT();
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} size={size} loading={pending} className={className}>
      {pending ? T("Enviando…") : (children ?? T("Salvar"))}
    </Button>
  );
}
