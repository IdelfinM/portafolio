import type { IconName } from '../components/Icon.astro';

type Item = string | { es: string; en: string };

// Tecnologias agrupadas para la portada. Solo lo que aparece en algun proyecto del portafolio:
// si un reclutador pregunta, hay codigo real detras de cada etiqueta.
export const stackGroups: { label: { es: string; en: string }; icon: IconName; items: Item[] }[] = [
  {
    label: { es: 'Backend', en: 'Backend' },
    icon: 'server',
    items: ['PHP 8.4', 'Laravel 12/13', 'Sanctum', 'C# / .NET 10', 'ASP.NET Core', 'EF Core', 'Node.js', 'Claude API'],
  },
  {
    label: { es: 'Frontend', en: 'Frontend' },
    icon: 'layout',
    items: ['Vue 3', 'Pinia', 'Vuetify', 'Tailwind CSS', 'Vite', 'Ionic', 'Angular', 'Capacitor', 'Avalonia'],
  },
  {
    label: { es: 'Datos', en: 'Data' },
    icon: 'database',
    items: ['MariaDB / MySQL', 'PostgreSQL', { es: 'Colas y jobs', en: 'Queues and jobs' }, { es: 'Migraciones', en: 'Migrations' }],
  },
  {
    label: { es: 'Calidad', en: 'Quality' },
    icon: 'flask',
    items: ['PHPUnit', 'Vitest', 'xUnit', 'Testcontainers', 'Jasmine / Karma', 'PHPStan / Larastan', 'NetArchTest'],
  },
  {
    label: { es: 'Infraestructura', en: 'Infrastructure' },
    icon: 'box',
    items: ['Docker Compose', 'nginx', 'php-fpm', 'Linux (Ubuntu, Debian)', 'systemd', "Let's Encrypt", 'GitHub Actions', 'Git / GitHub'],
  },
  {
    label: { es: 'Seguridad', en: 'Security' },
    icon: 'shield',
    items: ['RBAC', { es: 'CSP y cabeceras', en: 'CSP and headers' }, 'Rate limiting', { es: 'Auditoría inmutable', en: 'Immutable audit log' }, { es: 'Respaldos cifrados', en: 'Encrypted backups' }],
  },
];
