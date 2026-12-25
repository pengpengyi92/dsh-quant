import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import { apply } from '../lib/index.js'

const ctx = new Context()
try {
  await ctx.plugin(SystemPrompt)
  await ctx.plugin(ToolRuntime)
  await ctx.plugin({ name: 'dsh-quant', inject: ['tools'], apply })
  const args = { owner: 'pengpengyi92', repo: 'dsh-quant' }
  const result = await ctx.tools.execute({
    name: 'quant_repo_stats', callId: 'live-public-repo',
    arguments: args, signal: AbortSignal.timeout(20000),
  })
  assert.equal(result.isError, false, result.error?.message)
  const { owner, repo, stars, forks } = result.value
  assert.equal(owner, args.owner)
  assert.equal(repo, args.repo)
  for (const n of [stars, forks]) assert.ok(Number.isSafeInteger(n) && n >= 0)
  console.log({ owner, repo, stars, forks })
} finally {
  await ctx.fiber.dispose()
}
