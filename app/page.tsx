import { Site } from '@/components/site'
import { getProjects } from '@/lib/projects'

export const revalidate = 300

export default async function Home() {
  const projects = await getProjects()
  return <Site projects={projects} />
}
