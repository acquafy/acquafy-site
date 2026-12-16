"use client";
import { CloudOff, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useT } from "@/components/providers/LangProvider";
import { EmptyState } from "@/components/ui/EmptyState";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const T = useT();
  return (
    <main id="conteudo" className="mx-auto w-full max-w-3xl p-4 lg:p-6">
      <Card>
        <EmptyState
          icon={CloudOff}
          title={T("Não foi possível carregar os dados")}
          description={T("Tente novamente em instantes.")}
          action={
            <Button onClick={reset}>
              <RotateCw className="size-4" aria-hidden="true" />
              {T("Tentar novamente")}
            </Button>
          }
        />
      </Card>
    </main>
  );
}
