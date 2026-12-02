import { Link } from 'react-router-dom';
import { Feather } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-stone-200/80 bg-white/60 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-stone-900 text-white flex items-center justify-center">
            <Feather className="w-3.5 h-3.5" />
          </span>
          <span className="font-serif text-lg font-bold text-stone-900">Blinkwell</span>
          <span className="text-xs text-stone-400">•</span>
          <span className="text-xs text-stone-500">Editorial Publishing Platform</span>
        </div>
        <div className="flex items-center gap-6 text-sm text-stone-500">
          <Link to="/" className="hover:text-stone-900 transition-colors">
            Home
          </Link>
          <Link to="/create" className="hover:text-stone-900 transition-colors">
            Write
          </Link>
          <Link to="/my-blogs" className="hover:text-stone-900 transition-colors">
            My Blogs
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

