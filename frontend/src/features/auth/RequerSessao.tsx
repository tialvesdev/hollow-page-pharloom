import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSessaoQuery } from './authApi';

/**
 * Só mostra o conteúdo para quem entrou; os outros vão para /entrar e voltam depois.
 * Quem entrou mas ainda não respondeu as perguntas de spoiler vai antes para /primeiros-passos.
 */
export function RequerSessao({
  children,
  primeirosPassos = false,
}: {
  children: ReactNode;
  /** true na própria página das perguntas, para não mandar a pessoa para ela mesma. */
  primeirosPassos?: boolean;
}) {
  const { data: conta, isLoading } = useSessaoQuery();
  const local = useLocation();
  if (isLoading) {
    return (
      <p className="carregando" role="status">
        Abrindo o mapa…
      </p>
    );
  }
  if (!conta) {
    return <Navigate to="/entrar" replace state={{ voltarPara: local.pathname }} />;
  }
  if (!conta.spoilers && !primeirosPassos) {
    return <Navigate to="/primeiros-passos" replace />;
  }
  return <>{children}</>;
}
