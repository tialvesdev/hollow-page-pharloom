import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { criarStore } from '../../app/store';
import { Inicio } from './Inicio';

function sessao(conta: object | null) {
  return vi.fn(
    async () =>
      new Response(conta ? JSON.stringify(conta) : null, {
        status: conta ? 200 : 401,
        headers: { 'Content-Type': 'application/json' },
      }),
  );
}

function montar() {
  return render(
    <Provider store={criarStore()}>
      <MemoryRouter>
        <Inicio />
      </MemoryRouter>
    </Provider>,
  );
}

describe('Inicio', () => {
  it('mostra o nome e leva quem chega para criar conta ou entrar', async () => {
    vi.stubGlobal('fetch', sessao(null));
    montar();

    expect(screen.getByRole('heading', { level: 1, name: 'Hollow Page Pharloom' })).toBeVisible();
    const criar = await screen.findAllByRole('link', { name: 'Criar conta' });
    expect(criar.length).toBeGreaterThan(0);
    criar.forEach((l) => expect(l).toHaveAttribute('href', '/criar-conta'));
    expect(screen.getByRole('link', { name: 'Já tenho conta' })).toHaveAttribute('href', '/entrar');
  });

  it('troca as chamadas por "Abrir o mapa" para quem já entrou', async () => {
    vi.stubGlobal('fetch', sessao({ id: '1', nome: 'lira', email: 'lira@exemplo.test' }));
    montar();

    const abrir = await screen.findAllByRole('link', { name: 'Abrir o mapa' });
    abrir.forEach((l) => expect(l).toHaveAttribute('href', '/mapa'));
    expect(screen.queryByRole('link', { name: 'Criar conta' })).toBeNull();
  });

  it('atualiza a prévia do perfil ao escolher título e insígnia', async () => {
    vi.stubGlobal('fetch', sessao(null));
    montar();
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole('button', { name: 'Ouvinte da Marrow' }));
    const previa = screen.getByRole('group', { name: 'Prévia do seu perfil' });
    expect(previa).toHaveTextContent('Ouvinte da Marrow');
    expect(screen.getByRole('button', { name: 'Ouvinte da Marrow' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await usuario.click(screen.getByRole('button', { name: 'Carretel' }));
    expect(screen.getByRole('img', { name: 'Insígnia Carretel' })).toBeInTheDocument();
  });
});
