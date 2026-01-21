import { VideoPlayer } from "@/components/video-player"
import { Header } from "@/components/header"

export default function Page() {
  return (
    <div className="min-h-screen bg-neutral-950">
      <Header />
      
      {/* Main content area below header */}
      <main className="pt-14 h-screen flex flex-col">
        {/* Video player section - fills available space */}
        <div className="flex-1 bg-black flex items-center justify-center">
          <div className="w-full h-full max-h-[calc(100vh-56px)] lg:max-h-[calc(100vh-56px-80px)] aspect-video max-w-[calc((100vh-56px)*16/9)] lg:max-w-[calc((100vh-56px-80px)*16/9)]">
            <VideoPlayer src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" />
          </div>
        </div>

        {/* Video info section - only visible on larger screens */}
        <div className="hidden lg:block bg-neutral-950 px-6 py-4">
          <div className="max-w-5xl">
            <h1 className="text-white text-xl font-semibold mb-2">Big Buck Bunny</h1>
            <div className="flex items-center gap-4 text-neutral-400 text-sm">
              <span>1.2M views</span>
              <span>3 years ago</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
