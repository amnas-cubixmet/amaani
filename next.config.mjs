/** @type {import('next').NextConfig} */
const nextConfig={
 images:{
  // Homepage photos use local cache or direct browser loading; do not proxy remote hosts.
  remotePatterns:[],
  dangerouslyAllowLocalIP:false,
  formats:['image/webp'],
  minimumCacheTTL:86400,
  qualities:[75]
 },
 async headers(){return [{source:'/trading-photos/:file',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]},...['/admin/:path*','/collection/:path*','/data-collection/:path*','/api/:path*'].map(source=>({source,headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}]}))]}
};
export default nextConfig;
