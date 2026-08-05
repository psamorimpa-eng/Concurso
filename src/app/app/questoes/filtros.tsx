import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface MateriaOpcao {
  id: string;
  nome: string;
}

export function FiltrosQuestoes({
  materias,
  valores,
}: {
  materias: MateriaOpcao[];
  valores: { materiaId?: string; banca?: string; ano?: string; favorita?: string; busca?: string };
}) {
  return (
    <form method="get" className="flex flex-wrap items-end gap-2">
      <div className="flex-1 basis-40">
        <label htmlFor="busca" className="text-xs text-muted-foreground">
          Buscar
        </label>
        <Input id="busca" name="busca" defaultValue={valores.busca} placeholder="Texto do enunciado" />
      </div>
      <div>
        <label htmlFor="materiaId" className="text-xs text-muted-foreground">
          Matéria
        </label>
        <Select id="materiaId" name="materiaId" defaultValue={valores.materiaId ?? ""}>
          <option value="">Todas</option>
          {materias.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nome}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label htmlFor="banca" className="text-xs text-muted-foreground">
          Banca
        </label>
        <Input id="banca" name="banca" defaultValue={valores.banca} className="w-28" />
      </div>
      <div>
        <label htmlFor="ano" className="text-xs text-muted-foreground">
          Ano
        </label>
        <Input id="ano" name="ano" type="number" defaultValue={valores.ano} className="w-24" />
      </div>
      <label className="flex items-center gap-1.5 pb-2.5 text-sm">
        <input type="checkbox" name="favorita" value="1" defaultChecked={valores.favorita === "1"} />
        Favoritas
      </label>
      <Button type="submit" variant="outline">
        Filtrar
      </Button>
    </form>
  );
}
