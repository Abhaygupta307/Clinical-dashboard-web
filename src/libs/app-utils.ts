import { AppConfigurationClient } from '@azure/app-configuration'

export const getConfigSetting = async (
  key: string,
  type: 'string' | 'json' = 'string'
) => {
  const connectionString = process.env.APP_CONFIG_CONNECTION_STRING || ''

  const client = new AppConfigurationClient(connectionString)
  const setting = await client.getConfigurationSetting({
    key,
  })

  if (type.toLowerCase() === 'json') {
    try {
      const jsonValue = JSON.parse(setting?.value || '{}')
      return jsonValue
    } catch {
      throw new Error('Failed to parse JSON value')
    }
  }
  return setting.value
}

export const getConfigSettings = async (
  options: { key: string; type?: 'string' | 'json' }[]
) => {
  const connectionString = process.env.APP_CONFIG_CONNECTION_STRING || ''

  const client = new AppConfigurationClient(connectionString)

  const settings = await Promise.all(
    options.map(async ({ key, type }) => {
      const setting = await client.getConfigurationSetting({
        key,
      })

      if (type?.toLowerCase() === 'json') {
        try {
          const jsonValue = JSON.parse(setting?.value || '{}')
          return jsonValue
        } catch {
          throw new Error('Failed to parse JSON value')
        }
      }
      return setting.value
    })
  )

  return settings
}
