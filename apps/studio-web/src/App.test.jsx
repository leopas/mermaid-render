import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from './App.jsx';

vi.mock('./lib/persist/bootstrap.js', () => ({
  bootstrapPersistedSession: vi.fn(() => Promise.resolve(false)),
}));

vi.mock('./lib/persist/subscribe.js', () => ({
  attachPersistSubscription: vi.fn(() => () => {}),
}));

describe('App', () => {
  it('renderiza shell do studio e zona de importação', async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText(/mermaid studio/i)).toBeDefined();
    });
    expect(screen.getByText(/importar diagramas \.mmd/i)).toBeDefined();
  });
});
