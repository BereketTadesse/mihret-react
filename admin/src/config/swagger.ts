import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/** Interactive API docs at /docs (JSON at /docs-json). */
export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Mihret Admin API')
    .setVersion('1.0')
    .setDescription(
      [
        'Backend for the Mihret Multimedia website and admin panel.',
        '',
        '**Try it:** call `POST /auth/login`, copy `accessToken`, click **Authorize** and paste it.',
        '',
        '**Access** (shown at the start of each summary):',
        '- **Public**: no token needed (the website uses these).',
        '- **Admin**: any logged-in admin.',
        '- **Super admin**: only super admins. Admins get `403`.',
        '',
        'Errors look like `{ "statusCode": 400, "message": "…" | ["…"] }`.',
      ].join('\n'),
    )
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
    .addTag('Auth', 'Log in and check the session')
    .addTag('Dashboard', 'Admin nav: Dashboard')
    .addTag('Projects', 'Admin nav: Projects')
    .addTag('Categories', 'Admin nav: Categories')
    .addTag('Services', 'Admin nav: Services')
    .addTag('Team', 'Admin nav: Team')
    .addTag('Clients', 'Admin nav: Clients')
    .addTag('Home Page', 'Admin nav: Home Page')
    .addTag('Contact & Social', 'Admin nav: Contact & Social')
    .addTag('Messages', 'Admin nav: Messages, and the public contact form')
    .addTag('Settings', 'Admin nav: Settings (your own account)')
    .addTag('Admins', 'Admin nav: Admins (super admin only)')
    .addTag('Uploads', 'Image uploads')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, {
    customSiteTitle: 'Mihret Admin API',
    swaggerOptions: { persistAuthorization: true, docExpansion: 'none', tagsSorter: undefined, operationsSorter: undefined },
  });
}
