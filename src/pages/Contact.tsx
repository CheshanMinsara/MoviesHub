import { useState } from 'react';
import emailjs from '@emailjs/browser';
import { Navbar } from '@/components/Navbar';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Mail, Send, MessageSquare, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const EMAILJS_SERVICE_ID = 'movieshub';
const EMAILJS_TEMPLATE_ID = 'template_6wbk7kn';
const EMAILJS_PUBLIC_KEY = 'HpLXVAdtJiGRjUHgv';

const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSending(true);
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          name,
          email,
          title: subject || 'Message from MoviesHub User',
          message,
          time: new Date().toLocaleString(),
        },
        { publicKey: EMAILJS_PUBLIC_KEY },
      );
      toast.success("Message sent! We'll get back to you soon.");
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      console.error('EmailJS error:', err);
      toast.error('Failed to send message. Please try again or email us directly.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-black">
      <Navbar />

      <div className="shell gutter pt-28 pb-16">
        <div className="max-w-xl mx-auto">
          <div className="text-center mb-10 opacity-0 animate-fade-in-up">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl glass flex items-center justify-center text-amber-400">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-2">
              Contact Us
            </h1>
            <p className="text-sm sm:text-base text-white/55">
              Have questions or feedback? Send us a note anytime.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="glass-strong rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-white/80 text-xs uppercase tracking-wider">
                  Your Name *
                </Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  required
                  className="bg-white/[0.04] border-white/12 text-white placeholder:text-white/35 rounded-xl h-11 focus-visible:ring-amber-400/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-white/80 text-xs uppercase tracking-wider">
                  Your Email *
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={255}
                  required
                  className="bg-white/[0.04] border-white/12 text-white placeholder:text-white/35 rounded-xl h-11 focus-visible:ring-amber-400/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject" className="text-white/80 text-xs uppercase tracking-wider">
                  Subject
                </Label>
                <Input
                  id="subject"
                  placeholder="What's this about?"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  maxLength={200}
                  className="bg-white/[0.04] border-white/12 text-white placeholder:text-white/35 rounded-xl h-11 focus-visible:ring-amber-400/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message" className="text-white/80 text-xs uppercase tracking-wider">
                  Message *
                </Label>
                <Textarea
                  id="message"
                  placeholder="Write your message here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  maxLength={2000}
                  required
                  className="bg-white/[0.04] border-white/12 text-white placeholder:text-white/35 rounded-xl focus-visible:ring-amber-400/50"
                />
                <p className="text-xs text-white/40 text-right tabular-nums">
                  {message.length}/2000
                </p>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="capsule-btn capsule-btn-lit w-full h-11 justify-center disabled:opacity-60"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-white/50 mb-2">Or email us directly at</p>
            <a
              href="mailto:cheshanminsara@gmail.com"
              className="inline-flex items-center gap-2 text-amber-400 hover:text-amber-300 font-medium transition-colors"
            >
              <Mail className="h-4 w-4" />
              cheshanminsara@gmail.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;