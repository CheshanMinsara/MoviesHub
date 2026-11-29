import { Navbar } from '@/components/Navbar';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

const Disclaimer = () => {
  return (
    <div className="min-h-screen bg-black flex flex-col">
      <Navbar />
      <main className="flex-1 shell gutter pt-28 pb-16">
        <div className="max-w-4xl mx-auto">
          <Link to="/" className="capsule-btn glass text-white/80 hover:text-white mb-8 inline-flex">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>

          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl glass flex items-center justify-center text-amber-400 shrink-0">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
                Legal Disclaimer
              </h1>
              <p className="text-sm text-white/50 mt-1">
                Last updated: {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="glass rounded-3xl p-6 sm:p-8 space-y-8">
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-white">No Copyright Infringement Intended</h2>
              <p className="text-white/70 leading-relaxed">
                MoviesHubSL does not host any media files (videos, movies, or TV shows) on its own servers. All media content is provided by non-affiliated third-party providers. We only index and link to content provided by other sites via embedded iframes.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-white">Content Responsibility</h2>
              <p className="text-white/70 leading-relaxed">
                We do not upload, host, or transmit any copyrighted content. MoviesHubSL functions simply as a directory and search engine for content that is publicly available on the internet. Therefore, we cannot be held responsible for the accuracy, compliance, copyright, legality, decency, or any other aspect of the content provided by third-party embedded players.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-white">DMCA Information</h2>
              <p className="text-white/70 leading-relaxed">
                If you have any legal issues regarding the content, please contact the appropriate media file owners or host sites. Any takedown requests should be directed to the third-party platforms hosting the content, as removing links from our platform will not remove the content from the internet.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-white">External Links</h2>
              <p className="text-white/70 leading-relaxed">
                Our website may contain links to external websites that are not provided or maintained by or in any way affiliated with MoviesHubSL. Please note that we do not guarantee the accuracy, relevance, timeliness, or completeness of any information on these external websites.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Disclaimer;
