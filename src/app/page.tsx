import Link from "next/link";
import { ChatBubblesLogo } from "@/components/landing/chat-bubbles-logo";
import { LandingNav } from "@/components/layout/landing-nav";

export default function Home() {
  return (
    <div className="relative flex min-h-[100dvh] w-full min-w-0 flex-col items-center justify-center bg-white px-4 pb-20 pt-24 sm:px-6 sm:pb-24 sm:pt-28">
      <LandingNav />
      <div className="flex w-full min-w-0 max-w-[min(100%,var(--landing-max-width,32rem))] flex-col items-center text-center">
        <ChatBubblesLogo className="mb-8 sm:mb-10" />
        <h1 className="mb-4 text-3xl font-bold tracking-tight text-black sm:mb-5 sm:text-4xl">
          RayBot
        </h1>
        <p className="mb-12 max-w-md text-base leading-relaxed text-[#666666] sm:mb-14 sm:text-lg">
          Your companion for mental health, wellbeing, and gentle curiosity about
          the subconscious. Ask anything.
        </p>
        <Link
          href="/chat"
          className="inline-flex items-center justify-center rounded-[10px] bg-[#F64C63] px-10 py-3.5 text-[15px] font-medium text-white transition-opacity hover:opacity-95"
        >
          Start chatting
        </Link>
      </div>
    </div>
  );
}
