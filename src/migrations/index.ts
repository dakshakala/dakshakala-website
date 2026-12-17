import * as migration_20261217_001320_initial from './20261217_001320_initial'
import * as migration_20261217_142120_add_mcp_api_keys from './20261217_142120_add_mcp_api_keys'

export const migrations = [
  {
    up: migration_20261217_001320_initial.up,
    down: migration_20261217_001320_initial.down,
    name: '20261217_001320_initial',
  },
  {
    up: migration_20261217_142120_add_mcp_api_keys.up,
    down: migration_20261217_142120_add_mcp_api_keys.down,
    name: '20261217_142120_add_mcp_api_keys',
  },
]
