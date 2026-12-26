import {
  GraduationCap,
  HeartHandshake,
  Landmark,
  Network,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'

import type { CommunityPost } from '@/payload-types'

export const communityTypeIcons: Record<CommunityPost['type'], LucideIcon> = {
  alumni: GraduationCap,
  jamaah: UsersRound,
  organisasi: Network,
  program: Landmark,
  sosial: HeartHandshake,
}
