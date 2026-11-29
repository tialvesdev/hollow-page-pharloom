import { useEffect, type ReactNode } from 'react';
import { Ornamento } from './Ornamento';

type Tecla = { tecla: string; texto: string };

/**
 * Painel no estilo da conversa com vendedor do jogo: escuro e translúcido, sem bordas dos
 * lados, com floreio em cima e embaixo e as teclas de ação embaixo do floreio.
 * Esc chama aoVoltar; Enter fica com o formulário de dentro.
 */
export function PainelDoVendedor({
  children,
  teclas,
  aoVoltar,
  rotulo,
}: {
  children: ReactNode;
  teclas: Tecla[];
  aoVoltar?: () => void;
  rotulo: string;
}) {
  useEffect(() => {
    if (!aoVoltar) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') aoVoltar();
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [aoVoltar]);

  return (
    <section className="vendedor" aria-label={rotulo}>
      <Ornamento id="t-agulha" className="vendedor__floreio vendedor__floreio--cima" />
      <div className="vendedor__miolo">{children}</div>
      <div className="vendedor__pe">
        <Ornamento id="t-carretel" className="vendedor__floreio" invertido />
        <p className="vendedor__teclas" aria-hidden="true">
          {teclas.map((t) => (
            <span key={t.tecla}>
              <kbd>{t.tecla}</kbd>
              {t.texto}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
