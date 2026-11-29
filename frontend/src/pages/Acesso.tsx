import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { lerErro } from '../app/api';
import { CenaDeArea } from '../components/CenaDeArea';
import { Campo, LinkSeta } from '../components/base';
import { PainelDoVendedor } from '../components/PainelDoVendedor';
import { useCadastrarMutation, useEntrarMutation, useSessaoQuery } from '../features/auth/authApi';
import { validar, type Erros, type Modo } from '../features/auth/validar';
import './acesso.css';

export function Acesso({ modo }: { modo: Modo }) {
  const { data: conta } = useSessaoQuery();
  const [entrar, estadoEntrar] = useEntrarMutation();
  const [cadastrar, estadoCadastrar] = useCadastrarMutation();
  const navegar = useNavigate();
  const local = useLocation();
  const voltarPara = (local.state as { voltarPara?: string } | null)?.voltarPara ?? '/mapa';

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<Erros>({});
  const [erroGeral, setErroGeral] = useState('');

  const criando = modo === 'criar';
  const enviando = estadoEntrar.isLoading || estadoCadastrar.isLoading;

  // Quem já entrou não precisa desta tela; quem ainda não respondeu as perguntas vai para elas.
  if (conta) return <Navigate to={conta.spoilers ? voltarPara : '/primeiros-passos'} replace />;

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErroGeral('');
    const achados = validar(modo, { nome, email, senha });
    setErros(achados);
    if (Object.keys(achados).length) return;
    try {
      const nova = criando
        ? await cadastrar({ nome: nome.trim(), email: email.trim(), senha }).unwrap()
        : await entrar({ email: email.trim(), senha }).unwrap();
      navegar(nova.spoilers ? voltarPara : '/primeiros-passos', { replace: true });
    } catch (falha) {
      const { mensagem, campos } = lerErro(falha);
      setErros(campos);
      setErroGeral(Object.keys(campos).length ? '' : mensagem);
    }
  }

  return (
    <div className={`acesso acesso--${modo}`}>
      <CenaDeArea
        img="/img/conversa-musgo.webp"
        alt="Hornet parada em Moss Grotto, ao lado de uma gaiola coberta de musgo"
        foco="85% 50%"
      />

      <main className="acesso__lado">
        <nav className="acesso__topo" aria-label="Navegação">
          <LinkSeta to="/">Voltar ao início</LinkSeta>
        </nav>

        <PainelDoVendedor
          rotulo={criando ? 'Criar conta' : 'Entrar'}
          teclas={[
            { tecla: 'Enter', texto: criando ? 'Criar conta' : 'Entrar' },
            { tecla: 'Esc', texto: 'Voltar' },
          ]}
          aoVoltar={() => navegar('/')}
        >
          <form className="acesso__form" onSubmit={enviar} noValidate>
            <header className="acesso__cabeca">
              <h1>{criando ? 'Criar conta' : 'Entrar'}</h1>
              <p className="acesso__lore">
                {criando
                  ? 'Toda jornada começa em Moss Grotto.'
                  : 'Seu vessel está no último banco em que sentou.'}
              </p>
              {criando && (
                <p className="acesso__nota">
                  Depois, três perguntas rápidas para o site não estragar o jogo para você.
                </p>
              )}
            </header>

            {erroGeral && (
              <p className="aviso-erro" role="alert">
                {erroGeral}
              </p>
            )}

            <div className="acesso__campos">
              {criando && (
                <Campo
                  rotulo="Nome de usuário"
                  name="nome"
                  autoComplete="username"
                  placeholder="lira"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  erro={erros.nome}
                  dica="É como você aparece no mapa. Letras, números e _."
                  maxLength={24}
                />
              )}
              <Campo
                rotulo="E-mail"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="voce@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                erro={erros.email}
              />
              <Campo
                rotulo="Senha"
                name="senha"
                type="password"
                autoComplete={criando ? 'new-password' : 'current-password'}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                erro={erros.senha}
                dica={criando ? 'Pelo menos 8 caracteres.' : undefined}
              />
            </div>

            <div className="acesso__fim">
              <button type="submit" className="bt bt--largo" disabled={enviando}>
                {enviando
                  ? criando
                    ? 'Criando conta…'
                    : 'Entrando…'
                  : criando
                    ? 'Criar conta'
                    : 'Entrar'}
              </button>
              <p className="acesso__troca">
                {criando ? 'Já tem conta? ' : 'Ainda não tem conta? '}
                <Link to={criando ? '/entrar' : '/criar-conta'} state={local.state}>
                  {criando ? 'Entrar' : 'Criar conta'}
                </Link>
              </p>
            </div>
          </form>
        </PainelDoVendedor>
      </main>
    </div>
  );
}
