import { describe, expect, it } from 'vitest';

import { buildNewsletterHtml, forTestSend, newsletterNames, UNSUBSCRIBE_TAG } from '@/lib/newsletter';

const post = {
  title: 'Cómo construimos <TerraCore>',
  excerpt: 'Decisiones "técnicas" & aprendizajes',
  url: 'https://blog.luminaw.co/posts/terracore',
  authorName: 'Valentina',
  categoryName: 'Producto',
  coverUrl: 'https://cdn.example.com/cover.jpg',
};

describe('buildNewsletterHtml', () => {
  it('lleva el link de baja obligatorio y el link al post', () => {
    const html = buildNewsletterHtml(post);
    expect(html).toContain(`href="${UNSUBSCRIBE_TAG}"`);
    expect(html).toContain('href="https://blog.luminaw.co/posts/terracore"');
  });

  it('escapa el texto de usuario', () => {
    const html = buildNewsletterHtml(
      { ...post, authorName: '<script>alert(1)</script>' },
      '<img src=x onerror=alert(1)>',
    );
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;TerraCore&gt;');
    expect(html).toContain('&quot;técnicas&quot; &amp; aprendizajes');
  });

  it('solo pinta portadas https', () => {
    expect(buildNewsletterHtml(post)).toContain('<img src="https://cdn.example.com/cover.jpg"');
    expect(buildNewsletterHtml({ ...post, coverUrl: 'javascript:alert(1)' })).not.toContain('<img');
    expect(buildNewsletterHtml({ ...post, coverUrl: 'http://cdn.example.com/a.jpg' })).not.toContain('<img');
    expect(buildNewsletterHtml({ ...post, coverUrl: '/images/local.png' })).not.toContain('<img');
    expect(buildNewsletterHtml({ ...post, coverUrl: null })).not.toContain('<img');
  });

  it('la nota es opcional', () => {
    expect(buildNewsletterHtml(post)).not.toContain('white-space:pre-line');
    expect(buildNewsletterHtml(post, '  ')).not.toContain('white-space:pre-line');
    expect(buildNewsletterHtml(post, 'Hola a todas')).toContain('Hola a todas');
  });
});

describe('newsletterNames y forTestSend', () => {
  it('arma asunto y nombre de campaña con tope de largo', () => {
    const { subject, campaignName } = newsletterNames('  Un título  ');
    expect(subject).toBe('Un título');
    expect(campaignName).toBe('Blog W · Un título');
    expect(newsletterNames('x'.repeat(400)).subject).toHaveLength(150);
  });

  it('la prueba reemplaza la marca de Brevo', () => {
    const html = forTestSend(buildNewsletterHtml(post), 'https://blog.luminaw.co');
    expect(html).not.toContain(UNSUBSCRIBE_TAG);
    expect(html).toContain('href="https://blog.luminaw.co"');
  });
});
