'use client';

import { startTransition, useActionState, useRef, useState } from 'react';

import { createInvitationAction, sendNewsletterAction } from '@/app/admin/actions';
import type { FormState } from '@/app/auth/actions';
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
            <input
              className="input input--mono"
              readOnly
              value={state.message}
              style={{ flex: 1, minWidth: '220px' }}
            />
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
          <input
            id="invite-email"
            name="email"
            type="email"
            className="input"
            required
            style={{ flex: 1, minWidth: '220px' }}
          />
          <button type="submit" className="btn-primary btn-sm" disabled={pending} onClick={() => setCopied(false)}>
            Generar link
          </button>
        </div>
        <span className="field__hint">El link vence en 7 días y solo precarga el correo en el registro.</span>
      </div>
    </form>
  );
}

export function SuspendForm({ action }: { action: (formData: FormData) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" className="btn-secondary btn-sm" onClick={() => setOpen(true)}>
        Suspender
      </button>
    );
  }
  return (
    <form action={action} className="form-grid" style={{ width: '100%', gap: '8px' }}>
      <input
        name="reason"
        className="input"
        maxLength={300}
        placeholder="Motivo (opcional, solo lo ves tú)"
        aria-label="Motivo de la suspensión"
      />
      <div className="form-actions">
        <button type="submit" className="btn-secondary btn-sm">
          Confirmar suspensión
        </button>
        <button type="button" className="comment__action" onClick={() => setOpen(false)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

export function DeleteUserForm({
  action,
  username,
}: {
  action: (formData: FormData) => Promise<void>;
  username: string;
}) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState('');
  if (!open) {
    return (
      <button type="button" className="comment__action" onClick={() => setOpen(true)}>
        Eliminar
      </button>
    );
  }
  return (
    <form action={action} className="form-grid" style={{ width: '100%', gap: '8px' }}>
      <p className="item__note" style={{ marginTop: 0 }}>
        Se borran la cuenta y todo lo suyo: posts, comentarios, likes, guardados e imágenes. No se puede deshacer.
        Escribe <strong>{username}</strong> para confirmar.
      </p>
      <input
        name="confirm"
        className="input input--mono"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        autoComplete="off"
        aria-label="Escribe el usuario para confirmar"
      />
      <div className="form-actions">
        <button type="submit" className="btn-secondary btn-sm" disabled={confirm.trim().replace(/^@/, '') !== username}>
          Eliminar cuenta
        </button>
        <button type="button" className="comment__action" onClick={() => setOpen(false)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

type NewsletterPostOption = { id: string; title: string; sentAt: string | null };

export function NewsletterForm({ posts }: { posts: NewsletterPostOption[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, dispatch, pending] = useActionState<FormState, FormData>(sendNewsletterAction, {});
  const [postId, setPostId] = useState(posts[0]?.id ?? '');
  const [confirming, setConfirming] = useState(false);
  const selected = posts.find((p) => p.id === postId);

  function submit(intent: 'test' | 'send') {
    if (!formRef.current) return;
    const data = new FormData(formRef.current);
    data.set('intent', intent);
    setConfirming(false);
    startTransition(() => dispatch(data));
  }

  return (
    <form ref={formRef} className="form-grid" onSubmit={(e) => e.preventDefault()} style={{ gap: '12px' }}>
      <FormNotice error={state.error} message={state.message} />
      <div className="field">
        <label className="field__label" htmlFor="newsletter-post">
          Post
        </label>
        <select
          id="newsletter-post"
          name="postId"
          className="input"
          value={postId}
          onChange={(e) => {
            setPostId(e.target.value);
            setConfirming(false);
          }}
        >
          {posts.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
              {p.sentAt ? ' (ya enviado)' : ''}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="newsletter-note">
          Nota de apertura (opcional)
        </label>
        <textarea id="newsletter-note" name="note" className="input" rows={3} maxLength={600} />
        <span className="field__hint">
          Va arriba del post. El correo lleva el título, el resumen, la portada y el link de baja.
        </span>
      </div>
      {selected?.sentAt && (
        <label style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '13.5px' }}>
          <input type="checkbox" name="resend" /> Enviar de nuevo (ya se envió el{' '}
          {new Date(selected.sentAt).toLocaleDateString('es-CO')})
        </label>
      )}
      <div className="form-actions">
        <button
          type="button"
          className="btn-secondary btn-sm"
          disabled={pending || !postId}
          onClick={() => submit('test')}
        >
          Enviarme una prueba
        </button>
        {confirming ? (
          <>
            <button type="button" className="btn-primary btn-sm" disabled={pending} onClick={() => submit('send')}>
              Sí, enviar a toda la lista
            </button>
            <button type="button" className="comment__action" onClick={() => setConfirming(false)}>
              Cancelar
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn-primary btn-sm"
            disabled={pending || !postId}
            onClick={() => setConfirming(true)}
          >
            Enviar a la lista
          </button>
        )}
      </div>
    </form>
  );
}
