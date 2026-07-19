export default function Footer() {
  return (
    <footer className="mt-32 border-t border-white/10 px-6 py-12 text-center text-xs text-white/40">
      <p className="font-display text-lg italic text-white/70">BBS</p>
      <p className="mt-2">© {new Date().getFullYear()} BBS Maison de Mode. All rights reserved.</p>
    </footer>
  );
}
