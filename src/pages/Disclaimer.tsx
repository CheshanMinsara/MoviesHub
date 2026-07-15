import { Navbar } from '@/components/Navbar';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

const Disclaimer = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-24 max-w-4xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors mb-8">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center">
            <ShieldAlert className="h-6 w-6 text-orange-500" />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">Legal Disclaimer</h1>
        </div>

        <div className="prose prose-invert max-w-none space-y-6">
          <p className="text-muted-foreground text-lg">Last updated: {new Date().toLocaleDateString()}</p>
          
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white">No Copyright Infringement Intended</h2>
            <p className="text-gray-300 leading-relaxed">
              MoviesHubSL does not host any media files (videos, movies, or TV shows) on its own servers. All media content is provided by non-affiliated third-party providers. We only index and link to content provided by other sites via embedded iframes.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white">Content Responsibility</h2>
            <p className="text-gray-300 leading-relaxed">
              We do not upload, host, or transmit any copyrighted content. MoviesHubSL functions simply as a directory and search engine for content that is publicly available on the internet. Therefore, we cannot be held responsible for the accuracy, compliance, copyright, legality, decency, or any other aspect of the content provided by third-party embedded players.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white">DMCA Information</h2>
            <p className="text-gray-300 leading-relaxed">
              If you have any legal issues regarding the content, please contact the appropriate media file owners or host sites. Any takedown requests should be directed to the third-party platforms hosting the content, as removing links from our platform will not remove the content from the internet.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white">External Links</h2>
            <p className="text-gray-300 leading-relaxed">
              Our website may contain links to external websites that are not provided or maintained by or in any way affiliated with MoviesHubSL. Please note that we do not guarantee the accuracy, relevance, timeliness, or completeness of any information on these external websites.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Disclaimer;
