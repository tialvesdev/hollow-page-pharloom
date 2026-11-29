import { useState, type ReactNode } from 'react';
import { Insignia, type IdInsignia } from '../../components/Insignia';
import { Ornamento } from '../../components/Ornamento';
import { Vessel } from '../../components/Vessel';
import { useAoVer } from './useAoVer';

/** Máscaras desenhadas em Vessel.tsx. */
const QUANTAS_MASCARAS = 3;

const CAPAS = [
  { nome: 'Ferrugem', cor: '#b8612e' },
  { nome: 'Carmim', cor: '#9c2a30' },
  { nome: 'Musgo', cor: '#376742' },
  { nome: 'Névoa', cor: '#4a5a6a' },
  { nome: 'Osso', cor: '#cfc4b8' },
];
const TITULOS = ['Primeira agulha', 'Cartógrafa de Bone Bottom', 'Ouvinte da Marrow'];
const INSIGNIAS: { id: IdInsignia; nome: string }[] = [
  { id: 'musgo', nome: 'Broto' },
  { id: 'agulha', nome: 'Agulha' },
  { id: 'carretel', nome: 'Carretel' },
];

function Opcao({
  ativo,
  rotulo,
  className,
  onClick,
  children,
}: {
  ativo: boolean;
  rotulo: string;
  className?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`op ${className ?? ''}`}
      aria-pressed={ativo}
      aria-label={rotulo}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function Personalizacao() {
  const [mascara, setMascara] = useState(0);
  const [capa, setCapa] = useState(0);
  const [titulo, setTitulo] = useState(0);
  const [insignia, setInsignia] = useState(0);
  const [refConq, conqVista] = useAoVer<HTMLDivElement>(0.5);

  return (
    <section className="bloco envelope" id="perso" aria-labelledby="t-perso">
      <div className="cab">
        <h2 id="t-perso">Seu vessel, sua insígnia</h2>
        <p>
          Cada conta é um jogo salvo. Monte o seu vessel, escolha o título e mostre a insígnia que
          você ganhou andando pelo mapa.
        </p>
      </div>

      <div className="perso">
        <div className="oficina">
          <fieldset className="escolha">
            <legend>Máscara</legend>
            <div className="opcoes">
              {Array.from({ length: QUANTAS_MASCARAS }, (_, i) => (
                <Opcao
                  key={i}
                  ativo={mascara === i}
                  rotulo={`Máscara ${i + 1}`}
                  className="op--mascara"
                  onClick={() => setMascara(i)}
                >
                  <Vessel mascara={i} capa="#3a2a28" />
                </Opcao>
              ))}
            </div>
          </fieldset>
          <fieldset className="escolha">
            <legend>Capa</legend>
            <div className="opcoes">
              {CAPAS.map((c, i) => (
                <Opcao
                  key={c.nome}
                  ativo={capa === i}
                  rotulo={c.nome}
                  className="op--cor"
                  onClick={() => setCapa(i)}
                >
                  <i style={{ background: c.cor }} />
                </Opcao>
              ))}
            </div>
          </fieldset>
          <fieldset className="escolha">
            <legend>Título</legend>
            <div className="opcoes">
              {TITULOS.map((t, i) => (
                <Opcao key={t} ativo={titulo === i} rotulo={t} onClick={() => setTitulo(i)}>
                  {t}
                </Opcao>
              ))}
            </div>
          </fieldset>
          <fieldset className="escolha">
            <legend>Insígnia</legend>
            <div className="opcoes">
              {INSIGNIAS.map((x, i) => (
                <Opcao
                  key={x.id}
                  ativo={insignia === i}
                  rotulo={x.nome}
                  onClick={() => setInsignia(i)}
                >
                  {x.nome}
                </Opcao>
              ))}
            </div>
          </fieldset>
        </div>

        {/* O cartão de perfil é um slot de jogo salvo. */}
        <div className="slot" role="group" aria-label="Prévia do seu perfil">
          <div className="slot__dentro" />
          <Ornamento id="canto-superior" className="slot__cs" />
          <Ornamento id="canto-inferior-dir" className="slot__ci" />
          <span className="slot__linha slot__lv1" />
          <span className="slot__linha slot__lv2" />
          <span className="slot__linha slot__lh1" />
          <span className="slot__linha slot__lh2" />
          <div className="slot__conteudo">
            <div className="slot__ret" key={`${mascara}-${capa}`}>
              <Vessel mascara={mascara} capa={CAPAS[capa].cor} />
            </div>
            <div className="slot__nome">
              <b>@você</b>
              <Insignia id={INSIGNIAS[insignia].id} nome={INSIGNIAS[insignia].nome} tamanho={30} />
            </div>
            <span className="slot__titulo">{TITULOS[titulo]}</span>
            <div className="slot__rodape">
              <span>Moss Grotto</span>
              <span>0 posts</span>
            </div>
          </div>
        </div>
      </div>

      <div ref={refConq} className={`conquistas${conqVista ? ' vivo' : ''}`}>
        <div className="conq">
          <b>Primeira agulha</b>
          <p>Deixe seu primeiro post no mapa.</p>
          <span className="conq__ganho">Destrava o título</span>
        </div>
        <div className="conq">
          <b>Cartógrafa</b>
          <p>Poste em cinco regiões diferentes.</p>
          <span className="conq__ganho">Destrava a insígnia do carretel</span>
        </div>
        <div className="conq conq--trancada">
          <b>Ouvinte da Marrow</b>
          <p>Ouça dez covers postados na Marrow.</p>
          <div
            className="conq__barra"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={10}
            aria-valuenow={6}
            aria-label="Progresso"
          >
            <i />
          </div>
          <span className="conq__ganho">6 de 10</span>
        </div>
      </div>
    </section>
  );
}
