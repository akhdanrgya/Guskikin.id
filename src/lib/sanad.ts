import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { decodeSlug } from '@/lib/slug'
import type { Media, Scholar } from '@/payload-types'

const MAX_GENERATIONS = 12

export type ScholarNode = Pick<Scholar, 'birthYear' | 'deathYear' | 'id' | 'locations' | 'name' | 'slug'> & {
  portrait: Media | null
}

export type ScholarLineage = {
  /** Oldest generation first; the last entry holds the direct teachers. */
  generations: ScholarNode[][]
  students: ScholarNode[]
}

type Graph = {
  nodes: Map<number, ScholarNode>
  studentsOf: Map<number, Set<number>>
  teachersOf: Map<number, Set<number>>
}

const toID = (value: number | Scholar) => (typeof value === 'object' ? value.id : value)

const connect = (map: Map<number, Set<number>>, from: number, to: number) => {
  map.set(from, (map.get(from) ?? new Set()).add(to))
}

/** Editors may record a relation on either side, so both fields feed the same graph. */
const getGraph = cache(async (): Promise<Graph> => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'scholars',
    depth: 1,
    overrideAccess: false,
    pagination: false,
    select: {
      birthYear: true,
      deathYear: true,
      locations: true,
      name: true,
      portrait: true,
      slug: true,
      students: true,
      teachers: true,
    },
    sort: 'name',
  })

  const graph: Graph = { nodes: new Map(), studentsOf: new Map(), teachersOf: new Map() }
  for (const { birthYear, deathYear, id, locations, name, portrait, slug, students, teachers } of docs) {
    graph.nodes.set(id, {
      birthYear,
      deathYear,
      id,
      locations,
      name,
      portrait: portrait && typeof portrait === 'object' ? portrait : null,
      slug,
    })
    for (const teacher of teachers ?? []) {
      connect(graph.teachersOf, id, toID(teacher))
      connect(graph.studentsOf, toID(teacher), id)
    }
    for (const student of students ?? []) {
      connect(graph.studentsOf, id, toID(student))
      connect(graph.teachersOf, toID(student), id)
    }
  }
  return graph
})

const byLifetime = (a: ScholarNode, b: ScholarNode) =>
  (a.birthYear ?? a.deathYear ?? Infinity) - (b.birthYear ?? b.deathYear ?? Infinity) ||
  a.name.localeCompare(b.name, 'id')

const pickNodes = (graph: Graph, ids: Iterable<number>) =>
  [...ids].flatMap((id) => graph.nodes.get(id) ?? []).sort(byLifetime)

export const getScholars = async () => {
  const graph = await getGraph()
  return [...graph.nodes.values()].sort(byLifetime).map((scholar) => ({
    ...scholar,
    teachers: pickNodes(graph, graph.teachersOf.get(scholar.id) ?? []),
  }))
}

/** Database errors are thrown on purpose, so an outage is not reported as a missing page. */
export const getScholarBySlug = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'scholars',
    depth: 1,
    limit: 1,
    overrideAccess: false,
    pagination: false,
    where: { slug: { equals: decodeSlug(slug) } },
  })
  return docs[0] ?? null
})

export const getScholarLineage = async (scholarID: number): Promise<ScholarLineage> => {
  const graph = await getGraph()
  // Every scholar appears once, which also stops the walk when the recorded relations form a loop.
  const seen = new Set([scholarID])
  const generations: ScholarNode[][] = []
  let current = [scholarID]

  while (generations.length < MAX_GENERATIONS) {
    const teachers = new Set(current.flatMap((id) => [...(graph.teachersOf.get(id) ?? [])]))
    const next = [...teachers].filter((id) => !seen.has(id))
    if (!next.length) break
    next.forEach((id) => seen.add(id))
    generations.unshift(pickNodes(graph, next))
    current = next
  }

  const students = [...(graph.studentsOf.get(scholarID) ?? [])].filter((id) => !seen.has(id))
  return { generations, students: pickNodes(graph, students) }
}

export const formatLifetime = ({ birthYear, deathYear }: Pick<Scholar, 'birthYear' | 'deathYear'>) => {
  if (birthYear && deathYear) return `${birthYear}–${deathYear}`
  if (birthYear) return `Lahir ${birthYear}`
  return deathYear ? `Wafat ${deathYear}` : null
}
