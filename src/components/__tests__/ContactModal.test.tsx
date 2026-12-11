import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ContactModal } from '../ContactModal';

describe('ContactModal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('submits the form to /api/contact and displays success state', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactModal isOpen={true} onClose={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/Your Name/i), { target: { value: 'Ada Lovelace' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'ada@example.com' } });
    fireEvent.change(screen.getByLabelText(/Project Details/i), {
      target: { value: 'Let us build an API gateway.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /SEND MESSAGE/i }));

    await waitFor(() => {
      expect(screen.getByText(/Message Sent!/i)).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/contact',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('shows an error alert with retry and mailto fallback when /api/contact fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ error: 'Email service is not configured yet.' }),
      })
    );

    render(<ContactModal isOpen={true} onClose={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/Your Name/i), { target: { value: 'Alan Turing' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'alan@example.com' } });
    fireEvent.change(screen.getByLabelText(/Project Details/i), {
      target: { value: 'Need architecture review.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /SEND MESSAGE/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open Email App/i })).toHaveAttribute(
      'href',
      expect.stringContaining('mailto:')
    );
  });

  it('closes when Escape is pressed', () => {
    const onClose = vi.fn();
    render(<ContactModal isOpen={true} onClose={onClose} />);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
