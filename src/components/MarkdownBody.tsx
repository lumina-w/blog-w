import { Children, isValidElement, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';

import { extractToc, headingId } from '@/lib/markdown';

// HTML embebido permitido en posts (p. ej. el <video> del post de TerraCore),
// siempre pasado por sanitize: sin scripts, sin atributos on*, sin style y
// solo URLs http(s) o relativas.
const schema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), 'video', 'source'],
  attributes: {
    ...defaultSchema.attributes,
    video: ['src', 'poster', 'controls', 'autoPlay', 'muted', 'loop', 'playsInline', 'preload', 'width', 'height'],
    source: ['src', 'type'],
  },
};

function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') return String(child);
      if (isValidElement<{ children?: ReactNode }>(child)) return textOf(child.props.children);
      return '';
    })
    .join('');
}

function isExternal(href: string) {
  return /^https?:\/\//i.test(href) && !/^https?:\/\/(www\.)?blog\.luminaw\.co/i.test(href);
}

/** Cuerpo de un post en Markdown (GFM). Sirve en server y en el preview del editor. */
export function MarkdownBody({ source }: { source: string }) {
  // Ids de encabezado en el mismo orden que la tabla de contenidos.
  const queue = new Map<string, string[]>();
  for (const item of extractToc(source)) {
    queue.set(item.text, [...(queue.get(item.text) ?? []), item.id]);
  }
  const idFor = (children: ReactNode) => {
    const text = textOf(children).trim();
    return queue.get(text)?.shift() ?? headingId(text);
  };

  const components: Components = {
    h2: ({ children }) => <h2 id={idFor(children)}>{children}</h2>,
    h3: ({ children }) => <h3 id={idFor(children)}>{children}</h3>,
    a: ({ href = '', children }) =>
      isExternal(href) ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      ) : (
        <a href={href}>{children}</a>
      ),
    table: ({ children }) => (
      <div className="table-wrap">
        <table>{children}</table>
      </div>
    ),
    // Imágenes de posts: dominio y tamaño arbitrarios.
    // eslint-disable-next-line @next/next/no-img-element
    img: ({ src, alt }) => <img src={typeof src === 'string' ? src : undefined} alt={alt ?? ''} loading="lazy" />,
  };

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, [rehypeSanitize, schema]]} components={components}>
      {source}
    </ReactMarkdown>
  );
}
