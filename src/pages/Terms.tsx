import { Navbar } from '@/components/Navbar';
import { ArrowLeft, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

const Terms = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-24 max-w-4xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors mb-8">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl gradient-brand flex items-center justify-center shadow-glow">
            <FileText className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">Terms of Service</h1>
        </div>

        <div className="prose prose-invert max-w-none space-y-6">
          <p className="text-muted-foreground text-lg">Last updated: {new Date().toLocaleDateString()}</p>
          
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white">1. Acceptance of Terms</h2>
            <p className="text-gray-300 leading-relaxed">
              By accessing and using MoviesHubSL, you accept and agree to be bound by the terms and provision of this agreement.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white">2. Use License</h2>
            <p className="text-gray-300 leading-relaxed">
              This application is intended for personal, non-commercial use only. The content provided is for informational and entertainment purposes. We do not host any copyrighted material on our servers; we merely provide links to third-party services and APIs (like TMDB) that provide metadata and embedded players.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white">3. Third-Party Content</h2>
            <p className="text-gray-300 leading-relaxed">
              Our Service may contain links to third-party web sites or services that are not owned or controlled by MoviesHubSL. We have no control over, and assume no responsibility for, the content, privacy policies, or practices of any third party web sites or services.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white">4. API Usage</h2>
            <p className="text-gray-300 leading-relaxed">
              This product uses the TMDB API but is not endorsed or certified by TMDB. All movie and TV show metadata, including posters and backdrops, are provided by TMDB.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white">5. Changes to Terms</h2>
            <p className="text-gray-300 leading-relaxed">
              We reserve the right, at our sole discretion, to modify or replace these Terms at any time. Your continued use of the Service after any such changes constitutes your acceptance of the new Terms.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Terms;
