import 'server-only'
import { Client } from '@notionhq/client'
import { fallbackProjects, type Project } from './data'

function mapItem(item: any, i: number): Project {
  const p = item.properties || {}
  const title = p.title?.rich_text?.[0]?.plain_text || p.Name?.title?.[0]?.plain_text || 'Project'
  const raw: string = p.details?.rich_text?.[0]?.plain_text || p.description?.rich_text?.[0]?.plain_text || ''
  let problem = raw
  let solution = ''
  if (raw.includes('Solution:')) {
    const [a, b] = raw.split('Solution:')
    problem = a.replace('Problem:', '').trim()
    solution = b.trim()
  } else if (raw.includes('|')) {
    const [a, b] = raw.split('|')
    problem = a.trim()
    solution = b.trim()
  }
  return {
    id: item.id || String(i),
    title,
    problem: problem || undefined,
    solution: solution || undefined,
    tag: p.Tag?.select?.name || p.Category?.select?.name || 'Software Development',
    metric: p.Metric?.rich_text?.[0]?.plain_text || p.Result?.rich_text?.[0]?.plain_text || undefined,
    image: p.imageSrc?.url || p.Image?.url || undefined,
  }
}

export async function getProjects(): Promise<Project[]> {
  if (!process.env.NOTION_KEY || !process.env.NOTION_DB) return fallbackProjects
  try {
    const notion = new Client({ auth: process.env.NOTION_KEY })
    const res = await notion.databases.query({
      database_id: process.env.NOTION_DB,
      filter: { property: 'Status', status: { equals: 'Live' } },
    })
    const mapped = res.results.map(mapItem)
    if (!mapped.length) return fallbackProjects
    // Keep the original ordering rule: described projects first; Karepe / Boon last.
    const last = (p: Project) => /karepe|boon/i.test(p.title) || !p.problem?.trim()
    return [...mapped].sort((a, b) => Number(last(a)) - Number(last(b)))
  } catch (e) {
    console.error('Notion fetch failed', e)
    return fallbackProjects
  }
}
