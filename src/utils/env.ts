import { z } from 'zod'

export type ServerEnv = z.infer<typeof serverEnvSchema>
export const serverEnvSchema = z.object({
    SLACK_SIGNING_SECRET: z.string(),
    SLACK_BOT_TOKEN: z.string(),
    SLACK_APP_TOKEN: z.string(),
})

const getRawServerConfig = () =>
    ({
        // Provided by nais-*.yml secrets
        SLACK_SIGNING_SECRET: process.env.SLACK_SIGNING_SECRET,
        SLACK_BOT_TOKEN: process.env.SLACK_BOT_TOKEN,
        SLACK_APP_TOKEN: process.env.SLACK_APP_TOKEN,
    }) satisfies Record<keyof ServerEnv, string | undefined>

/**
 * Server envs are verified using Zod.
 */
export function getServerEnv(): ServerEnv {
    const rawConfig = getRawServerConfig()
    const result = serverEnvSchema.safeParse(rawConfig)
    if (result.success) {
        return result.data
    }

    const missing = Object.entries(rawConfig)
        .filter(([, value]) => value === undefined)
        .map(([key]) => key)
    throw new Error(
        missing.length ? `The following envs are missing: ${missing.join(', ')}` : 'Invalid server configuration',
        { cause: result.error },
    )
}

export const isLocal = process.env.NODE_ENV !== 'production'
