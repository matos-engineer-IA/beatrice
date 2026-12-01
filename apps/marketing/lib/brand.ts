export const brand = {
  brandName: 'Project Titanium',
  shortName: 'Titanium',
  assistantName: 'Beatrice',
  productDescription: 'Desenvolvemos websites, sistemas, automações e soluções de inteligência artificial para empresas.',
  brandTagline: 'Design. Engenharia. Inteligência.',
} as const;

export function siteOrigin(): URL | undefined {
  try {
    const url = new URL(process.env.TITANIUM_SITE_URL ?? '');
    if (url.protocol === 'https:' && url.pathname === '/' && !url.search && !url.hash && !url.username && !url.password) return url;
  } catch {
    return undefined;
  }
}

export function contactEmail(): string | undefined {
  const address = process.env.TITANIUM_CONTACT_EMAIL?.trim();
  return address && /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(address) ? address : undefined;
}
