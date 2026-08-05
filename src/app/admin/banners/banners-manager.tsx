"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { criarBannerAction, alternarBannerAction, excluirBannerAction, criarAnuncioAction, alternarAnuncioAction } from "./actions";

interface Banner {
  id: string;
  titulo: string;
  posicao: string;
  ativo: boolean;
}

interface Anuncio {
  id: string;
  nome: string;
  slot: string;
  ativo: boolean;
}

export function BannersManager({ banners, anuncios }: { banners: Banner[]; anuncios: Anuncio[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);

  async function novoBanner(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarBannerAction({
      titulo: String(formData.get("titulo") ?? ""),
      imagemUrl: String(formData.get("imagemUrl") ?? ""),
      linkUrl: String(formData.get("linkUrl") ?? ""),
      posicao: String(formData.get("posicao") ?? "dashboard_topo"),
    });
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) {
      (e.target as HTMLFormElement).reset();
      router.refresh();
    }
  }

  async function novoAnuncio(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const result = await criarAnuncioAction({ nome: String(formData.get("nome") ?? ""), slot: String(formData.get("slot") ?? "") });
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) {
      (e.target as HTMLFormElement).reset();
      router.refresh();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="mb-3 font-medium">Banners internos</h2>
        <div className="space-y-2">
          {banners.map((b) => (
            <Card key={b.id}>
              <CardContent className="flex items-center justify-between p-3 text-sm">
                <span>
                  {b.titulo} <Badge variant="outline">{b.posicao}</Badge>
                </span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await alternarBannerAction(b.id, !b.ativo);
                      router.refresh();
                    }}
                  >
                    {b.ativo ? "Desativar" : "Ativar"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await excluirBannerAction(b.id);
                      router.refresh();
                    }}
                  >
                    Excluir
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="mt-2">
          <CardContent className="p-4">
            <form onSubmit={novoBanner} className="grid gap-2 sm:grid-cols-4">
              <Input name="titulo" placeholder="Título" required />
              <Input name="imagemUrl" placeholder="URL da imagem (opcional)" />
              <Input name="linkUrl" placeholder="URL de destino (opcional)" />
              <Input name="posicao" placeholder="Posição" defaultValue="dashboard_topo" />
              <Button type="submit" loading={loading} className="sm:col-span-4">
                Criar banner
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 font-medium">Slots de anúncio</h2>
        <div className="space-y-2">
          {anuncios.map((a) => (
            <Card key={a.id}>
              <CardContent className="flex items-center justify-between p-3 text-sm">
                <span>
                  {a.nome} <Badge variant="outline">{a.slot}</Badge>
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await alternarAnuncioAction(a.id, !a.ativo);
                    router.refresh();
                  }}
                >
                  {a.ativo ? "Desativar" : "Ativar"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="mt-2">
          <CardContent className="p-4">
            <form onSubmit={novoAnuncio} className="grid gap-2 sm:grid-cols-3">
              <Input name="nome" placeholder="Nome do anúncio" required />
              <Input name="slot" placeholder="Slot (ex: sidebar)" required />
              <Button type="submit" className="sm:col-span-1">
                Criar
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
