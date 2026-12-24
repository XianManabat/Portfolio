import Image from "next/image";
import Link from "next/link"

export default function CaseStudy() {
  return (
    <main> 
      <div>
        <h1> this will be the case study preview</h1>
        <Link href="/">close</Link>
      </div>

      {/*sample picture or 3d*/}
      <section id="picture" className="px-6 py-24">
          <h2 className="text-3xl font-bold">sample picture or 3d</h2>
      </section>

       {/*downloadable documentation*/}
      <section id="link" className="px-6 py-24">
          <h2 className="text-3xl font-bold">downloadable documentation</h2>
      </section>

      {/*descrption*/}
      <section id="description" className="px-6 py-24">
          <h2 className="text-3xl font-bold">descrption</h2>
      </section>


    </main>
  );
}
