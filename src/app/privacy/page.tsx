import Link from "next/link";
import { guestAIEnabled } from "@/lib/features";
import { ChevronLeft } from "lucide-react";
export default function PrivacyPage() {
  return (
    <section className="profile-space">
      <div className="profile-space-inner about-space">
        <Link href="/about" className="design-back privacy-back" aria-label="Back to About"><ChevronLeft size={33} strokeWidth={3} /></Link>
        <header className="personal-header">
          <div>
            <h1>Privacy &amp; Data</h1>
            <p>A clear look at this demo.</p>
          </div>
        </header>
        <section className="personal-card about-note">
          <h2>While exploring as a guest</h2>
          {guestAIEnabled ? <p>Guest chat sends your companion’s name and up to 12 recent text messages through our server to OpenAI for a reply. Creating an illustrated buddy sends the photo you choose to OpenAI. We don’t save guest chats or generated buddies to the Supabase account database; they stay in this page session. OpenAI processes submitted content under its API data policies. Photos attached to chat stay local and are not analyzed by the chatbot.</p> : <p>Demo chat replies are scripted locally. Guest conversations and chat photos stay in the current page session and are not sent to OpenAI or saved to the Supabase account database.</p>}
          <p>
            Example friends and their rooms are fictional. Notes you leave there
            stay in the local demo and aren’t public messages.
          </p>
          <p>
            A session-storage flag remembers that you entered guest mode in this
            tab. Refreshing the app resets demo progress. Reset Demo clears the
            local demo state, including chats, photos, notes, and customization.
          </p>
        </section>
        <section className="personal-card about-note">
          <h2>Website services and accounts</h2>
          <p>
            Your browser requests the app, artwork, and fonts from the website
            host. In a configured environment, the existing Supabase client may
            check or refresh an account session. The demo does not claim to
            prevent hosting or authentication services from receiving normal
            connection information.
          </p>
          <p>
            Existing signed-in accounts use Supabase for private account data
            and storage. Their real AI conversations and character image
            requests use the server-side OpenAI integration. Those account
            features remain separate from the local guest demo. Guest progress
            is not automatically transferred into an account.
          </p>
        </section>
      </div>
    </section>
  );
}
