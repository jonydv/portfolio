import { z } from 'zod';
import { kebabSlug, publicAssetPath } from './primitives';

export const SKILL_CATEGORIES = [
  'backend',
  'ai',
  'frameworks',
  'state',
  'languages',
  'quality',
  'ecommerce',
] as const;
export const skillCategory = z.enum(SKILL_CATEGORIES);
export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export const SKILL_USAGES = ['work', 'personal'] as const;
export const skillUsage = z.enum(SKILL_USAGES);
export type SkillUsage = (typeof SKILL_USAGES)[number];

export const skillSchema = z
  .object({
    id: kebabSlug,
    label: z.string().trim().min(1).max(40),
    category: skillCategory,
    icon: publicAssetPath.nullable().default(null),
    featured: z.boolean().default(false),
    usage: skillUsage.nullable().default(null),
  })
  .refine((skill) => !skill.featured || skill.usage !== null, {
    message: 'Una skill destacada requiere usage',
    path: ['usage'],
  });

export const skillsSchema = z.array(skillSchema);

export type SkillSource = z.infer<typeof skillSchema>;
