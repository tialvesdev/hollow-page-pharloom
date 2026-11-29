import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { criarStore } from '../app/store';
import { PrimeirosPassos } from './PrimeirosPassos';

function resposta(status: number, corpo?: unknown) {
  return new Response(corpo === undefined ? null : JSON.stringify(corpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** API falsa que guarda o que foi enviado para /conta/spoilers. */
function apiFalsa() {
  const enviados: unknown[] = [];
  const conta = { id: '1', nome: 'lira', email: 'lira@exemplo.test', spoilers: null as unknown };
  const fetch = vi.fn(async (req: Request) => {
    const url = new URL(req.url);
    if (url.pathname.endsWith('/auth/eu')) return resposta(200, conta);
    if (url.pathname.endsWith('/conta/spoilers')) {
      const corpo = await req.json();
      enviados.push(corpo);
      conta.spoilers = corpo;
      return resposta(200, conta);
    }
    return resposta(404);
  });
  return { fetch, enviados };
}

function montar() {
  return render(
    <Provider store={criarStore()}>
      <MemoryRouter initialEntries={['/primeiros-passos']}>
        <Routes>
          <Route path="/primeiros-passos" element={<PrimeirosPassos />} />
          <Route path="/mapa" element={<p>tela do mapa</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
}

describe('PrimeirosPassos', () => {
  it('pergunta até onde a pessoa jogou cada jogo quando ela quer evitar spoiler', async () => {
    const { fetch, enviados } = apiFalsa();
    vi.stubGlobal('fetch', fetch);
    montar();
    const u = userEvent.setup();

    expect(screen.getByText('Pergunta 1 de 3')).toBeInTheDocument();
    const continuar = screen.getByRole('button', { name: 'Continuar' });
    expect(continuar).toBeDisabled();
    await u.click(screen.getByLabelText(/Sim, quero evitar/));
    await u.click(continuar);

    expect(
      screen.getByRole('heading', { name: 'Até onde você jogou Hollow Knight?' }),
    ).toBeVisible();
    await u.click(screen.getByLabelText(/Cheguei em City of Tears/));
    await u.click(screen.getByRole('button', { name: 'Continuar' }));

    expect(screen.getByRole('heading', { name: 'E Silksong?' })).toBeVisible();
    await u.click(screen.getByLabelText(/Comecei agora/));
    await u.click(screen.getByRole('button', { name: 'Concluir' }));

    expect(
      await screen.findByText('Você começa em Moss Grotto, como no jogo.'),
    ).toBeInTheDocument();
    expect(enviados).toEqual([{ evita: true, hollowKnight: 'CIDADE', silksong: 'INICIO' }]);

    await u.click(screen.getByRole('button', { name: 'Começar em Moss Grotto' }));
    expect(screen.getByText('tela do mapa')).toBeInTheDocument();
  });

  it('não pergunta o progresso de quem não liga para spoiler', async () => {
    const { fetch, enviados } = apiFalsa();
    vi.stubGlobal('fetch', fetch);
    montar();
    const u = userEvent.setup();

    await u.click(screen.getByLabelText(/Não ligo/));
    expect(screen.getByText('Pergunta 1 de 1')).toBeInTheDocument();
    await u.click(screen.getByRole('button', { name: 'Concluir' }));

    expect(
      await screen.findByText('Você começa em Moss Grotto, como no jogo.'),
    ).toBeInTheDocument();
    expect(enviados).toEqual([{ evita: false, hollowKnight: null, silksong: null }]);
  });
});
