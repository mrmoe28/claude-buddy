/** @type {import('next').NextConfig} */
const nextConfig = {
  // External packages for server components
  serverExternalPackages: [],
  
  // Enable PWA-like features for better voice app experience
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Permissions-Policy',
            value: 'microphone=*, camera=*',
          },
        ],
      },
    ];
  },
}

export default nextConfig;