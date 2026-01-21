import { VideoPlayer } from "@/components/video-player"

export default function Page() {
  return (
    <main className="fixed inset-0 w-full h-full bg-background flex items-center justify-center p-8">
      <VideoPlayer src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" />
    </main>
  )
}
