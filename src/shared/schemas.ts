import { z } from 'zod'

export const languageSchema = z.enum(['uk', 'en'])

export const memorySchema = z
  .object({
    min: z.number().int().min(512).max(65536),
    max: z.number().int().min(1024).max(65536),
  })
  .refine((value) => value.max >= value.min, {
    message: 'memory.max must be greater than or equal to memory.min',
  })

export const appSettingsSchema = z.object({
  language: languageSchema.default('uk'),
  memory: memorySchema.default(() => ({ min: 1024, max: 4096 })),
  javaPath: z.string().trim().min(1).nullable().default(null),
  closeLauncherOnGameStart: z.boolean().default(false),
  showSnapshots: z.boolean().default(false),
})

export const appSettingsPatchSchema = z
  .object({
    language: languageSchema.optional(),
    memory: memorySchema.optional(),
    javaPath: z.string().trim().min(1).nullable().optional(),
    closeLauncherOnGameStart: z.boolean().optional(),
    showSnapshots: z.boolean().optional(),
  })
  .strict()

export type AppSettings = z.infer<typeof appSettingsSchema>
export type AppSettingsPatch = z.infer<typeof appSettingsPatchSchema>
