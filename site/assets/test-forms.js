// Only the fingerprint is public. Google Forms enforces the actual access policy.
const expected = '0dd140405c0d2526e66980f2a1e0b97701f0268b1c32020e0800f8985e6b648d';

export async function testForms(fragment) {
  if (!/^[\w-]{30,160}\.[\w-]{30,160}$/.test(fragment)) return null;
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(fragment));
  const hex = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
  if (hex !== expected) return null;
  const [app, project] = fragment.split('.');
  const url = id => 'https://docs.google.com/forms/d/e/' + id + '/viewform';
  return { app: url(app), project: url(project) };
}
