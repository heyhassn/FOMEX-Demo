/**
 * Poll data for live chat voting feature
 */

export interface PollOption {
  id: string
  text: string
  votes: number
  percentage: number
}

export interface Poll {
  id: string
  question: string
  options: PollOption[]
  /** Time remaining in seconds */
  timeLeft: number
  isActive: boolean
  /** ID of option user voted for */
  userVotedOptionId?: string
}

export const DEMO_POLL: Poll = {
  id: 'poll-1',
  question: "من سيفوز في المباراة؟",
  options: [
    { id: '1', text: "الأهلي", votes: 450, percentage: 45 },
    { id: '2', text: "الهلال", votes: 350, percentage: 35 },
    { id: '3', text: "تعادل", votes: 200, percentage: 20 },
  ],
  timeLeft: 120,
  isActive: true
}
