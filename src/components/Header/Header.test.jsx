import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Header from './Header.jsx';

function renderHeader(initialPath = '/') {
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Header />
      <Routes>
        <Route path="/" element={<p>home page content</p>} />
        <Route path="/reservations" element={<p>reservations page content</p>} />
      </Routes>
    </MemoryRouter>,
  );

  return user;
}

describe('Header', () => {
  it('exposes one labelled main navigation landmark', () => {
    renderHeader();

    expect(screen.getByRole('navigation', { name: /main/i })).toBeInTheDocument();
  });

  it('gives the logo link an accessible name', () => {
    renderHeader();

    expect(
      screen.getByRole('link', { name: /little lemon, go to home page/i }),
    ).toBeInTheDocument();
  });

  it('marks the current page with aria-current', () => {
    renderHeader('/');

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Reservations' })).not.toHaveAttribute('aria-current');
  });

  it('toggles the mobile menu and reports its state through aria-expanded', async () => {
    const user = renderHeader();

    await user.click(screen.getByRole('button', { name: /open menu/i }));

    const closeButton = screen.getByRole('button', { name: /close menu/i });
    expect(closeButton).toHaveAttribute('aria-expanded', 'true');
    expect(closeButton).toHaveAttribute('aria-controls', 'primary-navigation');
    expect(document.getElementById('primary-navigation')).toHaveAttribute('data-open', 'true');
  });

  it('closes the menu with the Escape key', async () => {
    const user = renderHeader();

    await user.click(screen.getByRole('button', { name: /open menu/i }));
    await user.keyboard('{Escape}');

    expect(screen.getByRole('button', { name: /open menu/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('closes the menu and navigates when a link is used', async () => {
    const user = renderHeader();

    await user.click(screen.getByRole('button', { name: /open menu/i }));
    await user.click(screen.getByRole('link', { name: 'Reservations' }));

    expect(screen.getByText(/reservations page content/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /open menu/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });
});
