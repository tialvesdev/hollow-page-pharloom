import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { lerErro } from '../app/api';
import { CenaDeArea } from '../components/CenaDeArea';
import { PainelDoVendedor } from '../components/PainelDoVendedor';
import {
  useResponderSpoilersMutation,
  useSessaoQuery,
  type ProgressoHK,
  type ProgressoSilksong,
} from '../features/auth/authApi';
import './acesso.css';

type Opcao<T> = { valor: T; titulo: string; detalhe?: string };

/** Do começo ao fim de cada jogo. Só nomes de áreas que já aparecem no mapa, para não entregar nada. */
const HOLLOW_KNIGHT: Opcao<ProgressoHK>[] = [
  { valor: 'NAO_JOGOU', titulo: 'Ainda não joguei' },
  { valor: 'INICIO', titulo: 'Comecei agora', detalhe: 'Dirtmouth e Forgotten Crossroads' },
  { valor: 'GREENPATH', titulo: 'Passei de Greenpath', detalhe: 'Fungal Wastes e Fog Canyon' },
  { valor: 'CIDADE', titulo: 'Cheguei em City of Tears' },
  {
    valor: 'MEIO',
    titulo: 'Bem adiantado',
    detalhe: 'Crystal Peak, Resting Grounds, Deepnest e Kingdom’s Edge',
  },
  { valor: 'FINAL', titulo: 'Perto do fim' },
  { valor: 'TERMINOU', titulo: 'Terminei' },
];

const SILKSONG: Opcao<ProgressoSilksong>[] = [
  { valor: 'NAO_JOGOU', titulo: 'Ainda não joguei' },
  { valor: 'INICIO', titulo: 'Comecei agora', detalhe: 'Moss Grotto e Bone Bottom' },
  { valor: 'ATO1', titulo: 'No ato 1', detalhe: 'Explorando o reino' },
  { valor: 'ATO2', titulo: 'No ato 2', detalhe: 'Já cheguei na Cidadela' },
  { valor: 'ATO3', titulo: 'Depois do ato 2' },
  { valor: 'TERMINOU', titulo: 'Terminei' },
];

type Etapa = 'spoiler' | 'hk' | 'silksong' | 'pronto';

/** Lista de opções em ordem, desenhada como uma trilha do começo ao fim do jogo. */
function Trilha<T extends string>({
  nome,
  legenda,
  opcoes,
  valor,
  escolher,
}: {
  nome: string;
  legenda: string;
  opcoes: Opcao<T>[];
  valor: T | null;
  escolher: (v: T) => void;
}) {
  const marcado = opcoes.findIndex((o) => o.valor === valor);
  return (
    <fieldset className="trilha">
      <legend className="sr">{legenda}</legend>
      {opcoes.map((o, i) => (
        <label
          key={o.valor}
          className={`trilha__ponto${i === marcado ? ' trilha__ponto--marcado' : ''}${marcado >= 0 && i < marcado ? ' trilha__ponto--passado' : ''}`}
        >
          <input
            type="radio"
            name={nome}
            value={o.valor}
            checked={i === marcado}
            onChange={() => escolher(o.valor)}
          />
          <span className="trilha__no" aria-hidden="true" />
          <span className="trilha__texto">
            <b>{o.titulo}</b>
            {o.detalhe && <small>{o.detalhe}</small>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function PrimeirosPassos() {
  const { data: conta } = useSessaoQuery();
  const [responder, { isLoading }] = useResponderSpoilersMutation();
  const navegar = useNavigate();

  const [etapa, setEtapa] = useState<Etapa>('spoiler');
  const [evita, setEvita] = useState<boolean | null>(null);
  const [hk, setHk] = useState<ProgressoHK | null>(null);
  const [silksong, setSilksong] = useState<ProgressoSilksong | null>(null);
  const [erro, setErro] = useState('');

  const total = evita === false ? 1 : 3;
  const numero = etapa === 'spoiler' ? 1 : etapa === 'hk' ? 2 : 3;

  async function salvar(evitaSpoiler: boolean) {
    setErro('');
    try {
      await responder({
        evita: evitaSpoiler,
        hollowKnight: evitaSpoiler ? hk : null,
        silksong: evitaSpoiler ? silksong : null,
      }).unwrap();
      setEtapa('pronto');
    } catch (falha) {
      setErro(lerErro(falha).mensagem);
    }
  }

  function continuar() {
    if (etapa === 'spoiler') {
      if (evita) setEtapa('hk');
      else void salvar(false);
    } else if (etapa === 'hk') setEtapa('silksong');
    else if (etapa === 'silksong') void salvar(true);
  }

  function voltar() {
    if (etapa === 'hk') setEtapa('spoiler');
    else if (etapa === 'silksong') setEtapa('hk');
  }

  const podeSeguir =
    (etapa === 'spoiler' && evita !== null) ||
    (etapa === 'hk' && hk !== null) ||
    (etapa === 'silksong' && silksong !== null);
  const ultima = (etapa === 'spoiler' && evita === false) || etapa === 'silksong';

  return (
    <div className="acesso acesso--passos">
      <CenaDeArea
        img="/img/conversa-musgo.webp"
        alt="Hornet em Moss Grotto, ao lado de uma gaiola coberta de musgo"
        foco="85% 50%"
      />

      <main className="acesso__lado">
        <PainelDoVendedor
          rotulo="Primeiro acesso"
          teclas={
            etapa === 'pronto'
              ? [{ tecla: 'Enter', texto: 'Começar' }]
              : [
                  { tecla: 'Enter', texto: ultima ? 'Concluir' : 'Continuar' },
                  ...(etapa === 'spoiler' ? [] : [{ tecla: 'Esc', texto: 'Voltar' }]),
                ]
          }
          aoVoltar={etapa === 'hk' || etapa === 'silksong' ? voltar : undefined}
        >
          {etapa === 'pronto' ? (
            <section className="passos" aria-labelledby="t-pronto">
              <header className="acesso__cabeca">
                <h1 id="t-pronto">Tudo pronto, @{conta?.nome}</h1>
                <p className="acesso__lore">Você começa em Moss Grotto, como no jogo.</p>
                <p className="acesso__nota">
                  {evita
                    ? 'Posts sobre partes que você ainda não jogou ficam escondidos.'
                    : 'Você vê tudo o que o pessoal deixou, sem filtro.'}
                </p>
              </header>
              <div className="acesso__fim">
                <button
                  type="button"
                  className="bt bt--largo"
                  // Enter já começa: o botão recebe o foco quando a tela aparece.
                  autoFocus
                  onClick={() => navegar('/mapa', { replace: true })}
                >
                  Começar em Moss Grotto
                </button>
              </div>
            </section>
          ) : (
            <form
              className="passos"
              onSubmit={(e) => {
                e.preventDefault();
                if (podeSeguir) continuar();
              }}
              aria-labelledby="t-passo"
            >
              <p className="passos__conta">
                Pergunta {numero} de {total}
              </p>

              {etapa === 'spoiler' && (
                <>
                  <header className="acesso__cabeca">
                    <h1 id="t-passo">Spoiler te incomoda?</h1>
                    <p className="acesso__nota">
                      O pessoal posta sobre o jogo inteiro: chefes, finais, segredos. Dá para
                      esconder o que você ainda não viu.
                    </p>
                  </header>
                  <fieldset className="escolha-dupla">
                    <legend className="sr">Spoiler te incomoda?</legend>
                    {[
                      {
                        v: true,
                        titulo: 'Sim, quero evitar',
                        texto: 'Você diz até onde jogou e o resto fica escondido.',
                      },
                      {
                        v: false,
                        titulo: 'Não ligo',
                        texto: 'Você vê tudo o que o pessoal deixou no mapa.',
                      },
                    ].map((o) => (
                      <label
                        key={String(o.v)}
                        className={`escolha-dupla__op${evita === o.v ? ' escolha-dupla__op--marcada' : ''}`}
                      >
                        <input
                          type="radio"
                          name="evita"
                          checked={evita === o.v}
                          onChange={() => setEvita(o.v)}
                        />
                        <b>{o.titulo}</b>
                        <span>{o.texto}</span>
                      </label>
                    ))}
                  </fieldset>
                </>
              )}

              {etapa === 'hk' && (
                <>
                  <header className="acesso__cabeca">
                    <h1 id="t-passo">Até onde você jogou Hollow Knight?</h1>
                    <p className="acesso__nota">
                      O primeiro jogo. Escolha o ponto mais longe que você chegou.
                    </p>
                  </header>
                  <Trilha
                    nome="hk"
                    legenda="Até onde você jogou Hollow Knight"
                    opcoes={HOLLOW_KNIGHT}
                    valor={hk}
                    escolher={setHk}
                  />
                </>
              )}

              {etapa === 'silksong' && (
                <>
                  <header className="acesso__cabeca">
                    <h1 id="t-passo">E Silksong?</h1>
                    <p className="acesso__nota">Escolha o ponto mais longe que você chegou.</p>
                  </header>
                  <Trilha
                    nome="silksong"
                    legenda="Até onde você jogou Silksong"
                    opcoes={SILKSONG}
                    valor={silksong}
                    escolher={setSilksong}
                  />
                </>
              )}

              {erro && (
                <p className="aviso-erro" role="alert">
                  {erro}
                </p>
              )}

              <div className="passos__acoes">
                {etapa !== 'spoiler' && (
                  <button type="button" className="bt bt--sec" onClick={voltar}>
                    Voltar
                  </button>
                )}
                <button type="submit" className="bt" disabled={!podeSeguir || isLoading}>
                  {isLoading ? 'Salvando…' : ultima ? 'Concluir' : 'Continuar'}
                </button>
              </div>
            </form>
          )}
        </PainelDoVendedor>
      </main>
    </div>
  );
}
