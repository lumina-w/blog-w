type Props = {
  name: string;
  initials: string;
  avatar?: string | null;
  size?: 'sm' | 'lg' | 'xl';
};

export function Avatar({ name, initials, avatar, size = 'sm' }: Props) {
  const sizeClass = size === 'lg' ? 'byline__avatar--lg' : size === 'xl' ? 'byline__avatar--xl' : '';
  return (
    <span className={`byline__avatar ${sizeClass}`}>
      {avatar ? (
        // Avatares de OAuth (Google, GitHub, LinkedIn) y URLs de perfil.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatar} alt={name} referrerPolicy="no-referrer" />
      ) : (
        initials
      )}
    </span>
  );
}
