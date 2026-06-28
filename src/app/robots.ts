import { MetadataRoute } from 'next'
 
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/builder/', '/api/'],
    },
    sitemap: 'https://vayqar.com/sitemap.xml',
  }
}
