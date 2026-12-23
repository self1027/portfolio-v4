import type { Language } from '../types';
import type { IconId } from './icons';

type Text = Record<Language, string>;
/** Drawings live in icons.ts. A tool uses the one with its own id; a concept names its drawing in `icon`. */
export interface Skill { id: string; name: string | Text; icon?: IconId; projects?: string[]; }

/** Names follow Murilo's LinkedIn. Each skill appears once, ordered by how often his target jobs ask for it. */
export const skillGroups: { id: string; title: Text; skills: Skill[] }[] = [
  {
    id: 'api',
    title: { 'pt-BR': 'APIs com Node.js', 'en-US': 'APIs with Node.js' },
    skills: [
      { id: 'node', name: 'Node.js', projects: ['livro', 'integra', 'infinity-ttt'] },
      { id: 'typescript', name: 'TypeScript', projects: ['megan-trimmer', 'infinity-ttt'] },
      { id: 'javascript', name: 'JavaScript', projects: ['livro', 'integra'] },
      { id: 'rest', name: { 'pt-BR': 'APIs REST', 'en-US': 'REST APIs' }, icon: 'exchange' },
      { id: 'nest', name: 'NestJS' },
      { id: 'express', name: 'Express.js', projects: ['integra', 'infinity-ttt'] },
      { id: 'auth', name: { 'pt-BR': 'Autenticação e segurança de API', 'en-US': 'Authentication and API security' }, icon: 'shield' },
      { id: 'swagger', name: 'Swagger / OpenAPI' },
    ],
  },
  {
    id: 'data',
    title: { 'pt-BR': 'SQL e dados', 'en-US': 'SQL and data' },
    skills: [
      { id: 'postgres', name: 'PostgreSQL' },
      { id: 'mysql', name: 'MySQL / MariaDB', projects: ['livro'] },
      { id: 'sqlserver', name: 'SQL Server' },
      { id: 'mongo', name: 'MongoDB' },
      { id: 'redis', name: 'Redis' },
      { id: 'modeling', name: { 'pt-BR': 'Modelagem e otimização', 'en-US': 'Modeling and optimization' }, icon: 'table', projects: ['livro'] },
      { id: 'prisma', name: 'Prisma ORM' },
      { id: 'drizzle', name: 'Drizzle ORM' },
      { id: 'sequelize', name: 'Sequelize ORM', projects: ['livro'] },
    ],
  },
  {
    id: 'cloud',
    title: { 'pt-BR': 'AWS, CI/CD e deploy', 'en-US': 'AWS, CI/CD and deployment' },
    skills: [
      { id: 'cicd', name: { 'pt-BR': 'CI/CD com GitHub Actions', 'en-US': 'CI/CD with GitHub Actions' } },
      { id: 'docker', name: 'Docker' },
      { id: 'linux', name: 'Linux', projects: ['livro'] },
      { id: 'ec2', name: 'Amazon EC2' },
      { id: 's3', name: 'Amazon S3' },
      { id: 'nginx', name: 'Nginx', projects: ['livro'] },
      { id: 'monitoring', name: { 'pt-BR': 'Monitoramento e observabilidade', 'en-US': 'Monitoring and observability' }, icon: 'monitor' },
      { id: 'gcp', name: 'Google Cloud' },
    ],
  },
  {
    id: 'messaging',
    title: { 'pt-BR': 'Filas e tempo real', 'en-US': 'Queues and real time' },
    skills: [
      { id: 'sqs', name: 'Amazon SQS' },
      { id: 'micro', name: { 'pt-BR': 'Microsserviços', 'en-US': 'Microservices' }, icon: 'cells' },
      { id: 'distributed', name: { 'pt-BR': 'Sistemas distribuídos', 'en-US': 'Distributed systems' }, icon: 'mesh' },
      { id: 'async', name: { 'pt-BR': 'Programação assíncrona', 'en-US': 'Asynchronous programming' }, icon: 'clock' },
      { id: 'websocket', name: 'WebSocket', projects: ['integra', 'infinity-ttt'] },
    ],
  },
  {
    id: 'quality',
    title: { 'pt-BR': 'Testes e arquitetura', 'en-US': 'Testing and architecture' },
    skills: [
      { id: 'git', name: 'Git' },
      { id: 'tests', name: { 'pt-BR': 'Testes unitários e de integração', 'en-US': 'Unit and integration tests' }, icon: 'flask' },
      { id: 'vitest', name: 'Vitest' },
      { id: 'review', name: 'Code review', icon: 'review' },
      { id: 'solid', name: 'SOLID', icon: 'column' },
      { id: 'di', name: { 'pt-BR': 'Injeção de dependência', 'en-US': 'Dependency injection' }, icon: 'syringe' },
      { id: 'patterns', name: 'Design patterns', icon: 'puzzle' },
      { id: 'ddd', name: 'DDD', icon: 'contexts' },
      { id: 'hexagonal', name: { 'pt-BR': 'Arquitetura hexagonal', 'en-US': 'Hexagonal architecture' }, icon: 'ports' },
      { id: 'design', name: 'System design', icon: 'diagram' },
    ],
  },
];

const pairs = `node typescript, node javascript, node nest, node express, node async, node websocket,
typescript nest, typescript prisma, typescript drizzle, typescript vitest, javascript express,
rest nest, rest express, rest swagger, rest auth, nest swagger, nest di, auth redis,
postgres prisma, postgres drizzle, postgres modeling, postgres redis, mysql sequelize, mysql modeling, sqlserver modeling, mongo prisma,
docker linux, docker ec2, docker cicd, docker micro, docker gcp, linux ec2, linux nginx, nginx ec2, ec2 s3, ec2 cicd, ec2 monitoring,
cicd git, cicd tests, monitoring micro, monitoring distributed,
sqs micro, sqs async, sqs distributed, micro distributed, websocket async, websocket redis,
git review, tests vitest, tests hexagonal, tests review, solid di, solid patterns, solid hexagonal, ddd hexagonal, ddd micro, ddd modeling,
design distributed, design micro, design modeling`.split(',').map(pair => pair.trim().split(' '));

/** Skills that work together with this one, in the order they appear on the page. */
export const partners = (id: string) => skillGroups.flatMap(group => group.skills).filter(skill => pairs.some(pair => skill.id !== id && pair.includes(id) && pair.includes(skill.id)));
