import { VideoPlayer } from "@/components/video-player"

export default function Page() {
  return (
    <main className="fixed inset-0 w-full h-full bg-black">
      <VideoPlayer src="/match-summary.mp4" />
    </main>
  )
}
