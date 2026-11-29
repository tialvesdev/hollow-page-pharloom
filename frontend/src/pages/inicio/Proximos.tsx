import { Vessel } from '../../components/Vessel';
import { useAoVer } from './useAoVer';

/** Prévia do chat: as três conversas que vão existir. */
function PreviaChat() {
  return (
    <div className="chat" aria-hidden="true">
      <div className="chat__abas">
        <span className="chat__aba chat__aba--ativa">Geral</span>
        <span className="chat__aba">Grupos</span>
        <span className="chat__aba">Direto</span>
      </div>
      <div className="chat__msgs">
        <p className="chat__msg">
          <b>@maru</b> alguém já achou o banco escondido da Marrow?
        </p>
        <p className="chat__msg">
          <b>@vel</b> atrás da cachoeira, deixei uma agulha lá
        </p>
        <p className="chat__msg chat__msg--minha">vou lá agora</p>
      </div>
    </div>
  );
}

/** Prévia das peças do personagem que vão poder ser trocadas. */
function PreviaPecas() {
  return (
    <div className="pecas" aria-hidden="true">
      {[
        { m: 0, c: '#9c2a30' },
        { m: 1, c: '#376742' },
        { m: 2, c: '#4a5a6a' },
        { m: 1, c: '#b8612e' },
      ].map((p, i) => (
        <span key={i} className="pecas__vessel">
          <Vessel mascara={p.m} capa={p.c} />
        </span>
      ))}
    </div>
  );
}

const PASSOS = [
  {
    quando: 'Agora',
    titulo: 'O mapa e os posts',
    texto: 'Viajar pelo reino, andar pelas salas e deixar fanart, áudio, vídeo, mod ou texto.',
    previa: null,
  },
  {
    quando: 'Em seguida',
    titulo: 'Personagem do seu jeito',
    texto:
      'Montar o vessel peça por peça: máscara, capa, agulha e as peças que as conquistas destravam.',
    previa: <PreviaPecas />,
  },
  {
    quando: 'Depois',
    titulo: 'Chat',
    texto: 'Conversa direta, grupos e um chat geral do reino, para combinar e trocar dicas.',
    previa: <PreviaChat />,
  },
];

export function Proximos() {
  const [ref, visto] = useAoVer<HTMLOListElement>(0.25);
  return (
    <section className="bloco envelope" id="proximos" aria-labelledby="t-proximos">
      <div className="cab">
        <h2 id="t-proximos">Próximos passos</h2>
        <p>O mapa vem primeiro. Depois dele, o que está a caminho:</p>
      </div>
      <ol ref={ref} className={`rumo${visto ? ' vivo' : ''}`}>
        {PASSOS.map((p, i) => (
          <li key={p.titulo} className="rumo__passo" style={{ animationDelay: `${i * 0.12}s` }}>
            <span className={`rumo__no${i === 0 ? ' rumo__no--feito' : ''}`} aria-hidden="true" />
            <span className="rumo__quando">{p.quando}</span>
            <h3>{p.titulo}</h3>
            <p>{p.texto}</p>
            {p.previa}
          </li>
        ))}
      </ol>
    </section>
  );
}
