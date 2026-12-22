import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getSource } from '@/lib/content/source';
import {
  getCredentials,
  getExperience,
  getGoals,
  getProfile,
  getServices,
  getSkills,
  getSocialLinks,
} from '@/lib/content/repository';
import { LOCALES } from '@/lib/i18n/routing';
import { ICON_NAMES } from '@/lib/content/schema/primitives';

const PUBLIC_ROOT = join(process.cwd(), 'public');
const EXPECTED_PROJECT_COUNT = 13;
const EXPECTED_SERVICE_COUNT = 4;
const EXPECTED_FEATURED_SKILL_COUNT = 26;
const EXPECTED_GENERATED_MEDIA_COUNT = 1;
const RETIRED_PROJECT_SLUGS = ['jdvm-movie'];
const STORE_PROJECT_SLUGS = ['crocs', 'belsport', 'bold', 'bamers', 'antihuman', 'aufbau', 'promesa'];
const OFFLINE_PROJECT_SLUGS = ['spartacus-demo', 'k-one', 'tupemesa'];

const source = getSource();
const skillIds = new Set(source.skills.map((skill) => skill.id));
const iconNames = new Set<string>(ICON_NAMES);

function assetExistsOnDisk(assetPath: string): boolean {
  return existsSync(join(PUBLIC_ROOT, assetPath.replace(/^\//, '')));
}

function collectAssetPaths(): string[] {
  const paths: string[] = [source.profile.image];

  for (const project of source.projects) {
    if (project.media.kind === 'screenshots') {
      if (project.media.logo !== null) paths.push(project.media.logo);
      paths.push(project.media.desktopImage, project.media.mobileImage);
    }
  }

  for (const service of source.services) if (service.image) paths.push(service.image);
  for (const skill of source.skills) if (skill.icon) paths.push(skill.icon);

  return paths;
}

describe('integridad de proyectos', () => {
  it('se publica la cantidad esperada de proyectos', () => {
    expect(source.projects).toHaveLength(EXPECTED_PROJECT_COUNT);
  });

  it('los proyectos con el sitio fuera de linea no se publican', () => {
    const publishedSlugs = source.projects.map((project) => project.slug);

    for (const slug of OFFLINE_PROJECT_SLUGS) {
      expect(publishedSlugs, `${slug} deberia estar excluido`).not.toContain(slug);
    }
  });

  it('los slugs son unicos', () => {
    const slugs = source.projects.map((project) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('los order son unicos', () => {
    const orders = source.projects.map((project) => project.order);
    expect(new Set(orders).size).toBe(orders.length);
  });

  it('todo stack referencia una skill existente', () => {
    for (const project of source.projects) {
      for (const skillId of project.stack) {
        expect(skillIds, `${project.slug} referencia "${skillId}"`).toContain(skillId);
      }
    }
  });

  it('solo los proyectos sin captura usan media generada', () => {
    const generated = source.projects.filter((project) => project.media.kind === 'generated');
    expect(generated).toHaveLength(EXPECTED_GENERATED_MEDIA_COUNT);
    expect(generated.map((project) => project.slug)).toEqual(['medusa-storefront']);
  });

  it('los cuerpos tienen la misma cantidad de parrafos en ambos idiomas', () => {
    for (const project of source.projects) {
      expect(project.body.es.length, project.slug).toBe(project.body.en.length);
    }
  });
});

describe('integridad de la portada del reclutador', () => {
  it('se publican cuatro areas de especializacion', () => {
    expect(source.services).toHaveLength(EXPECTED_SERVICE_COUNT);
  });

  it('el stack destacado tiene la cantidad esperada y cada skill declara su uso', () => {
    const featured = source.skills.filter((skill) => skill.featured);
    expect(featured).toHaveLength(EXPECTED_FEATURED_SKILL_COUNT);
    for (const skill of featured) expect(skill.usage, skill.id).not.toBeNull();
  });

  it('cada tienda conserva su propio caso y JDVM Movie se retiro', () => {
    const slugs = source.projects.map((project) => project.slug);
    for (const store of STORE_PROJECT_SLUGS) expect(slugs).toContain(store);
    expect(slugs).not.toContain('sap-commerce-stores');
    for (const retired of RETIRED_PROJECT_SLUGS) expect(slugs).not.toContain(retired);
  });

  it('las tiendas declaran el liderazgo del frontend', () => {
    for (const store of STORE_PROJECT_SLUGS) {
      const project = source.projects.find((candidate) => candidate.slug === store);
      expect(project?.role.en, store).toBe('Frontend lead');
    }
  });
});

describe('integridad de palabras clave y evidencia', () => {
  const FEATURED_PERSONAL_IDS = [
    'python',
    'fastapi',
    'langchain',
    'langgraph',
    'qdrant',
    'llm-evals',
    'opentelemetry',
    'nestjs',
    'playwright',
    'docker',
  ];
  const UNSUPPORTED_SKILL_LABELS = /aws\b|azure|gcp|kubernetes|terraform|fine-tuning|java\b|\.net/i;
  const FORBIDDEN_TEXT = ['evals in CI', 'evals en CI', 'SafeCore', 'risk-analysis', 'Ingeniero full-stack'];

  it('toda skill destacada enlaza a su evidencia', () => {
    for (const skill of source.skills.filter((candidate) => candidate.featured)) {
      expect(skill.evidence, skill.id).not.toBeNull();
    }
  });

  it('las skills de Python y evals figuran solo como trabajo propio', () => {
    for (const id of FEATURED_PERSONAL_IDS) {
      expect(source.skills.find((skill) => skill.id === id)?.usage, id).toBe('personal');
    }
  });

  it('el stack destacado no declara tecnologias sin respaldo', () => {
    for (const skill of source.skills.filter((candidate) => candidate.featured)) {
      expect(skill.label, skill.id).not.toMatch(UNSUPPORTED_SKILL_LABELS);
    }
  });

  it('ningun texto publico contiene afirmaciones descartadas', () => {
    const serialized = JSON.stringify([source.profile, source.experience, source.projects, source.goals]);
    for (const forbidden of FORBIDDEN_TEXT) expect(serialized).not.toContain(forbidden);
  });

  it('el rol de Qubik se divide en las fechas confirmadas', () => {
    const qubik = source.experience.find((entry) => entry.id === 'qubik-commerce');
    expect(qubik?.highlights.en[0]).toContain('Mar 2021 – Jan 2023');
    expect(qubik?.highlights.en[0]).toContain('Jan 2023 – Jun 2026');
  });
});

describe('integridad de assets', () => {
  it('todo asset referenciado existe en disco', () => {
    for (const assetPath of collectAssetPaths()) {
      expect(assetExistsOnDisk(assetPath), assetPath).toBe(true);
    }
  });

  it('todo asset referenciado esta en el manifiesto de medios', () => {
    for (const assetPath of collectAssetPaths()) {
      expect(source.media[assetPath], assetPath).toBeDefined();
    }
  });

  it('el pdf del cv existe para cada idioma', () => {
    for (const locale of LOCALES) {
      expect(assetExistsOnDisk(source.profile.cv[locale].href)).toBe(true);
    }
  });
});

describe('integridad de iconos', () => {
  it('todo icono de contenido existe en el registro', () => {
    for (const credential of source.credentials) expect(iconNames).toContain(credential.icon);
    for (const goal of source.goals) expect(iconNames).toContain(goal.icon);
    for (const link of source.social) expect(iconNames).toContain(link.icon);
  });
});

describe('integridad de idiomas', () => {
  it('ningun campo localizado esta vacio en ninguno de los dos idiomas', () => {
    for (const experience of source.experience) {
      for (const locale of LOCALES) {
        expect(experience.role[locale].trim().length, experience.id).toBeGreaterThan(0);
        expect(experience.highlights[locale].length, experience.id).toBeGreaterThan(0);
      }
    }

    for (const project of source.projects) {
      for (const locale of LOCALES) {
        expect(project.summary[locale].trim().length, project.slug).toBeGreaterThan(0);
      }
    }
  });

  it('los enlaces de credenciales son https', () => {
    for (const credential of source.credentials) {
      if (credential.credentialUrl) {
        expect(credential.credentialUrl.startsWith('https://'), credential.id).toBe(true);
      }
    }
  });
});

describe('consistencia editorial y de perfil', () => {
  const FORBIDDEN_ENGLISH_LEAKS = [
    'Pausa profesional',
    'Patrón BFF',
    'Agentes de IA',
    'Librerías NPM',
    'Accesibilidad WCAG',
    'Buenos Aires',
    'Contacto desde tu página web',
  ];

  it('la version en ingles no filtra cadenas conocidas en espanol', () => {
    const englishPayload = JSON.stringify({
      profile: getProfile('en'),
      experience: getExperience('en'),
      credentials: getCredentials('en'),
      goals: getGoals('en'),
      services: getServices('en'),
      skills: getSkills(),
      social: getSocialLinks(),
    });

    for (const phrase of FORBIDDEN_ENGLISH_LEAKS) {
      expect(englishPayload).not.toContain(phrase);
    }
  });

  it('ningun contenido usa SafeCore con C mayuscula ni Buenos Aires', () => {
    const payload = JSON.stringify({
      profile: source.profile,
      experience: source.experience,
      credentials: source.credentials,
      goals: source.goals,
      services: source.services,
      skills: source.skills,
    });

    expect(payload).not.toContain('SafeCore');
    expect(payload).not.toContain('Buenos Aires');
  });

  it('los evals solo se atribuyen a proyectos propios, nunca a Qubik, Safecore ni a las areas', () => {
    const qubik = source.experience.find((entry) => entry.id === 'qubik-commerce');
    const attributedToWork = JSON.stringify({
      qubik,
      projects: source.projects,
      services: source.services,
      goals: source.goals,
    });

    expect(attributedToWork.toLowerCase()).not.toContain('evals');
    expect(source.skills.find((skill) => skill.id === 'llm-evals')?.usage).toBe('personal');
  });

  it('ningun resumen mezcla 10 anos con IA en la misma oracion', () => {
    for (const locale of LOCALES) {
      const profile = getProfile(locale);
      const sentences = `${profile.summary} ${profile.bio}`.split(/[.!?]+/);

      for (const sentence of sentences) {
        const mentionsTenYears = /10\s+(años|years)/i.test(sentence);
        const mentionsAi = /\b(IA|AI)\b/.test(sentence);
        const isCanonicalSeparated = /2025/.test(sentence);
        expect(mentionsTenYears && mentionsAi && !isCanonicalSeparated, sentence).toBe(false);
      }
    }
  });
});
