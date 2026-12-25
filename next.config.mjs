/**
 * Exportación estática para GitHub Pages.
 *
 * En un sitio de proyecto (usuario.github.io/mi-repo) todo cuelga de "/mi-repo".
 * El workflow obtiene ese prefijo de GitHub y lo pasa en NEXT_PUBLIC_BASE_PATH;
 * en local, o con dominio propio, queda vacío.
 *
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  output: 'export',
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
