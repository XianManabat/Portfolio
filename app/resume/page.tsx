import Image from "next/image";
import Link from "next/link"

export default function Acheivements() {
  return (
    <main> 
      <div>
        <h1> this will be the Acheivements page</h1>
        <Link href="/">close</Link>
      </div>

      {/*resume*/}
      <section id="resume" className="px-6 py-24">
          <h2 className="text-3xl font-bold">resume</h2>
      </section>

       {/*Projects*/}
      <section id="projects" className="px-6 py-24">
          <h2 className="text-3xl font-bold">Projects</h2>
      </section>

      {/*certificate*/}
      <section id="certificate" className="px-6 py-24">
          <h2 className="text-3xl font-bold">certificate</h2>
      </section>


    </main>
  );
}
