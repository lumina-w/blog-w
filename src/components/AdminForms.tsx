'use client';

import { useState } from 'react';

import { createInvitationAction } from '@/app/admin/actions';
import { FormNotice } from '@/components/auth/FormNotice';
import { useFormAction } from '@/components/useFormAction';

export function RejectForm({ action }: { action: (formData: FormData) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" className="btn-secondary btn-sm" onClick={() => setOpen(true)}>
        Devolver
      </button>
    );
  }
  return (
    <form action={action} className="form-grid" style={{ width: '100%', gap: '8px' }}>
      <textarea
        name="note"
        className="input"
        rows={3}
        placeholder="Qué debe ajustar el autor (opcional, se lo mostramos en su notificación)."
        maxLength={1000}
      />
      <div className="form-actions">
        <button type="submit" className="btn-secondary btn-sm">
          Devolver al autor
        </button>
        <button type="button" className="comment__action" onClick={() => setOpen(false)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

export function InvitationForm() {
  const [state, onSubmit, pending] = useFormAction(createInvitationAction);
  const [copied, setCopied] = useState(false);

  return (
    <form className="form-grid" onSubmit={onSubmit} style={{ gap: '12px' }}>
      <FormNotice error={state.error} />
      {state.ok && state.message && (
        <div className="notice">
          Invitación para {state.email}. Copia el link ahora: no se vuelve a mostrar.
          <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
            <input className="input input--mono" readOnly value={state.message} style={{ flex: 1, minWidth: '220px' }} />
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={async () => {
                await navigator.clipboard.writeText(state.message ?? '').catch(() => null);
                setCopied(true);
              }}
            >
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </div>
      )}
      <div className="field">
        <label className="field__label" htmlFor="invite-email">
          Correo de la persona invitada
        </label>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <input id="invite-email" name="email" type="email" className="input" required style={{ flex: 1, minWidth: '220px' }} />
          <button type="submit" className="btn-primary btn-sm" disabled={pending} onClick={() => setCopied(false)}>
            Generar link
          </button>
        </div>
        <span className="field__hint">El link vence en 7 días y solo precarga el correo en el registro.</span>
      </div>
    </form>
  );
}
