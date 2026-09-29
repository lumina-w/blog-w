'use client';

import { signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';

import { changePasswordAction, sendPasswordCodeAction, updateProfileAction } from '@/app/me/actions';
import { Avatar } from '@/components/Avatar';
import { FormNotice } from '@/components/auth/FormNotice';
import { ImageUpload } from '@/components/ImageUpload';
import { useFormAction } from '@/components/useFormAction';

type Profile = {
  name: string;
  username: string;
  headline: string | null;
  bio: string | null;
  avatar: string | null;
  links: { website?: string; linkedin?: string; github?: string; x?: string };
};

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, onSubmit, pending] = useFormAction(updateProfileAction);
  const [avatar, setAvatar] = useState(profile.avatar ?? '');
  const [uploadError, setUploadError] = useState('');
  const [uploaded, setUploaded] = useState(false);
  return (
    <form
      className="panel form-grid"
      onSubmit={(e) => {
        setUploaded(false);
        onSubmit(e);
      }}
    >
      <div className="panel__head" style={{ marginBottom: 0 }}>
        <h2>Perfil</h2>
      </div>
      <FormNotice
        error={uploadError || state.error}
        message={uploaded ? 'Imagen subida. Guarda el perfil para aplicarla.' : state.message}
      />

      <div className="field">
        <label className="field__label" htmlFor="name">
          Nombre
        </label>
        <input id="name" name="name" className="input" defaultValue={profile.name} required maxLength={80} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="username">
          Usuario
        </label>
        <input
          id="username"
          name="username"
          className="input input--mono"
          defaultValue={profile.username}
          required
          maxLength={20}
        />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="headline">
          Rol o línea corta
        </label>
        <input
          id="headline"
          name="headline"
          className="input"
          defaultValue={profile.headline ?? ''}
          maxLength={80}
          placeholder="Frontend · DX"
        />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="bio">
          Bio
        </label>
        <textarea id="bio" name="bio" className="input" rows={4} defaultValue={profile.bio ?? ''} maxLength={600} />
      </div>
      <div className="field">
        <span className="field__label">Foto de perfil</span>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <Avatar
            name={profile.name}
            initials={profile.name.trim().slice(0, 2).toUpperCase() || '?'}
            avatar={avatar || null}
            size="xl"
          />
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <ImageUpload
              kind="avatar"
              label={avatar ? 'Cambiar foto' : 'Subir foto'}
              onUploaded={(url) => {
                setAvatar(url);
                setUploaded(true);
                setUploadError('');
              }}
              onError={(message) => {
                setUploaded(false);
                setUploadError(message);
              }}
            />
            {avatar && (
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => {
                  setAvatar('');
                  setUploaded(false);
                }}
              >
                Quitar foto
              </button>
            )}
          </div>
        </div>
        {/* Solo lo llena la subida: el server rechaza cualquier URL que no sea suya. */}
        <input type="hidden" name="avatar" value={avatar} />
        <span className="field__hint">Solo imágenes JPG, PNG, WebP o GIF, hasta 2 MB. Recuerda guardar el perfil.</span>
      </div>
      {(['website', 'linkedin', 'github', 'x'] as const).map((key) => (
        <div className="field" key={key}>
          <label className="field__label" htmlFor={key}>
            {{ website: 'Sitio web', linkedin: 'LinkedIn', github: 'GitHub', x: 'X' }[key]}
          </label>
          <input
            id={key}
            name={key}
            className="input"
            defaultValue={profile.links[key] ?? ''}
            placeholder="https://…"
          />
        </div>
      ))}
      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? 'Guardando…' : 'Guardar perfil'}
        </button>
      </div>
    </form>
  );
}

export function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [state, onSubmit, pending] = useFormAction(changePasswordAction);
  const [codeState, onSendCode, sending] = useFormAction(sendPasswordCodeAction);

  // Cambiar la contraseña revoca todas las sesiones: se limpia la cookie y se
  // vuelve a iniciar sesión.
  useEffect(() => {
    if (state.signOut) void signOut({ callbackUrl: '/auth/signin?changed=1' });
  }, [state.signOut]);

  const codeSent = Boolean(codeState.ok);
  return (
    <>
      {!hasPassword && (
        <form className="panel form-grid" onSubmit={onSendCode}>
          <div className="panel__head" style={{ marginBottom: 0 }}>
            <h2>Crear contraseña</h2>
          </div>
          <p style={{ fontSize: '13.5px' }}>
            Entras con Google, GitHub o LinkedIn. Para crear una contraseña y entrar también con tu correo, te
            mandamos un código a tu correo registrado.
          </p>
          <FormNotice error={codeState.error} message={codeState.message} />
          <div className="form-actions">
            <button type="submit" className="btn-secondary" disabled={sending}>
              {sending ? 'Enviando…' : codeSent ? 'Enviar otro código' : 'Enviarme un código'}
            </button>
          </div>
        </form>
      )}
      {(hasPassword || codeSent) && (
        <form className="panel form-grid" onSubmit={onSubmit}>
          <div className="panel__head" style={{ marginBottom: 0 }}>
            <h2>{hasPassword ? 'Contraseña' : 'Ingresa el código'}</h2>
          </div>
          <FormNotice error={state.error} message={state.message} />
          {hasPassword ? (
            <div className="field">
              <label className="field__label" htmlFor="current">
                Contraseña actual
              </label>
              <input
                id="current"
                name="current"
                type="password"
                className="input"
                autoComplete="current-password"
                required
              />
            </div>
          ) : (
            <div className="field">
              <label className="field__label" htmlFor="code">
                Código del correo
              </label>
              <input
                id="code"
                name="code"
                className="input input--mono"
                autoComplete="one-time-code"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={12}
                required
              />
              <span className="field__hint">8 caracteres, letras y números.</span>
            </div>
          )}
          <div className="field">
            <label className="field__label" htmlFor="new-password">
              Nueva contraseña
            </label>
            <input
              id="new-password"
              name="password"
              type="password"
              className="input"
              autoComplete="new-password"
              minLength={10}
              required
            />
            <span className="field__hint">Mínimo 10 caracteres.</span>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-secondary" disabled={pending}>
              {pending ? 'Guardando…' : 'Guardar contraseña'}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
