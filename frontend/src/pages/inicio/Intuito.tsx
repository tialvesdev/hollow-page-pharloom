import { Ornamento } from '../../components/Ornamento';

const FEED = [
  'bom dia, alguém vai jogar hoje',
  'print do chefe de ontem',
  'teoria sobre a Hornet',
  null,
  'meme da forja',
  'link de speedrun',
  'alguém achou o banco?',
  'vou dormir',
  'reclamação do patch',
  'print do mapa',
  'mais um meme',
  'quem mais travou aqui',
];

export function Intuito() {
  return (
    <section className="bloco envelope" id="intuito" aria-labelledby="t-intuito">
      <div className="cab">
        <h2 id="t-intuito">O feed esquece. O mapa guarda.</h2>
        <p className="lore">
          O que os fãs fazem se espalha por cem lugares e some em dois dias. Aqui cada coisa fica
          presa no lugar do jogo a que pertence.
        </p>
      </div>
      <div className="contraste" aria-hidden="true">
        <div className="contraste__feed">
          <span className="contraste__rot">Num feed</span>
          <div className="contraste__rolo">
            {FEED.map((t, i) =>
              t ? (
                <div key={i} className="contraste__post">
                  <i />
                  {t}
                </div>
              ) : (
                <div key={i} className="contraste__post contraste__post--arte">
                  <i />
                  <span />
                </div>
              ),
            )}
          </div>
        </div>
        <div className="contraste__guarda">
          <span className="contraste__rot">No mapa</span>
          <Ornamento id="agulha" className="contraste__pino" />
          <div className="contraste__ficha">
            <span />
            <div>
              <b>@lira</b>
              <br />
              Moss Grotto, há 3 meses
            </div>
          </div>
        </div>
      </div>
      <div className="frases">
        <p>
          Num feed, o desenho de alguém passa entre um meme e um bom dia, e ninguém acha de novo.
        </p>
        <p>
          No mapa, ele continua na sala que o inspirou. Quem passar por ali amanhã, ou daqui a um
          ano, encontra.
        </p>
      </div>
    </section>
  );
}
