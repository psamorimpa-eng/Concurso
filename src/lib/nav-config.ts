import {
  IconDashboard,
  IconExam,
  IconPlan,
  IconTimer,
  IconReview,
  IconQuestion,
  IconSimulado,
  IconFlashcard,
  IconTrail,
  IconAi,
  IconCommunity,
  IconChart,
  IconSettings,
  IconTarget,
  IconTrophy,
} from "@/components/ui/icons";

export const APP_NAV = [
  { href: "/app/dashboard", label: "Dashboard", icon: IconDashboard },
  { href: "/app/concursos", label: "Concursos", icon: IconExam },
  { href: "/app/plano", label: "Plano de estudo", icon: IconPlan },
  { href: "/app/sessoes", label: "Sessões", icon: IconTimer },
  { href: "/app/revisoes", label: "Revisões", icon: IconReview },
  { href: "/app/questoes", label: "Questões", icon: IconQuestion },
  { href: "/app/simulados", label: "Simulados", icon: IconSimulado },
  { href: "/app/flashcards", label: "Flashcards", icon: IconFlashcard },
  { href: "/app/edital", label: "Edital verticalizado", icon: IconTarget },
  { href: "/app/ia", label: "Aprova IA", icon: IconAi },
  { href: "/app/trilhas", label: "Trilhas e gamificação", icon: IconTrail },
  { href: "/app/desafios", label: "Desafios", icon: IconTrophy },
  { href: "/app/provas", label: "Provas e notas de corte", icon: IconChart },
  { href: "/app/reta-final", label: "Reta final", icon: IconChart },
  { href: "/app/comunidade", label: "Comunidade", icon: IconCommunity },
  { href: "/app/turmas", label: "Turmas (Professor)", icon: IconCommunity },
  { href: "/app/configuracoes", label: "Configurações", icon: IconSettings },
] as const;

export const BOTTOM_NAV = [
  APP_NAV[0],
  APP_NAV[3],
  APP_NAV[4],
  APP_NAV[9],
] as const;
