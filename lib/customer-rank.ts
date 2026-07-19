import { countCustomerChatMessages } from '@/lib/chat-store'
import { CustomerRecord } from '@/lib/customer-store'
import {
  RankBreakdown,
  RankDefinition,
  computeRankBreakdown,
  nextRank,
  resolveRank,
} from '@/lib/member-rank'

export type CustomerRankView = {
  rank: RankDefinition
  next_rank: RankDefinition | null
  breakdown: RankBreakdown
  progress_to_next: number
  points_to_next: number | null
}

export async function buildCustomerRankView(
  customer: CustomerRecord,
): Promise<CustomerRankView> {
  const chatMessages = await countCustomerChatMessages(customer.phone)
  const breakdown = computeRankBreakdown({
    stats: customer.stats,
    chatMessages,
  })
  const rank = resolveRank(breakdown.score)
  const upcoming = nextRank(breakdown.score)

  let progress_to_next = 1
  let points_to_next: number | null = null
  if (upcoming) {
    const span = Math.max(1, upcoming.minScore - rank.minScore)
    const gained = Math.max(0, breakdown.score - rank.minScore)
    progress_to_next = Math.min(1, gained / span)
    points_to_next = Math.max(0, upcoming.minScore - breakdown.score)
  }

  return {
    rank,
    next_rank: upcoming,
    breakdown,
    progress_to_next,
    points_to_next,
  }
}
