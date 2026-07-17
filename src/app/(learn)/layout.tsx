import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">{children}</main>
      <Footer />
    </>
  );
}
