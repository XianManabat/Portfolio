import Link from "next/link"
import ResumeContent from "./ResumeContent";

export default function Acheivements() {
  return (
    <main className="min-h-screen bg-[#E8E8E8] pt-20 text-[#1D1D1F] dark:bg-[#161618] dark:text-[#F5F5F7]">
      <h1 className="sr-only">Resume, projects and certificates</h1>
      <Link href="/" className="ml-6 text-sm hover:underline">close</Link>
      <ResumeContent />
    </main>
  );
}
