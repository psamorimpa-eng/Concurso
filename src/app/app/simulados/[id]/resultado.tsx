import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/feature/stat-card";

interface Item {
  id: string;
  ordem: number;
  respostaDada: string | null;
  correta: boolean | null;
  questao: { enunciado: string; gabarito: string; alternativas: { id: string; texto: string }[] | null };
}

export function Resultado({
  acertos,
  erros,
  emBranco,
  notaFinal,
  itens,
}: {
  acertos: number;
  erros: number;
  emBranco: number;
  notaFinal: number | null;
  itens: Item[];
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Nota" value={notaFinal ?? 0} />
        <StatCard label="Acertos" value={acertos} tone="success" />
        <StatCard label="Erros" value={erros} tone="warning" />
        <StatCard label="Em branco" value={emBranco} />
      </div>

      <div className="space-y-3">
        {itens.map((item, i) => (
          <Card key={item.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium">
                  {i + 1}. {item.questao.enunciado}
                </p>
                {item.correta === null ? (
                  <Badge variant="outline">Em branco</Badge>
                ) : item.correta ? (
                  <Badge variant="success">Correta</Badge>
                ) : (
                  <Badge variant="destructive">Incorreta</Badge>
                )}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Sua resposta: {item.respostaDada ?? "—"} • Gabarito: {item.questao.gabarito}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
