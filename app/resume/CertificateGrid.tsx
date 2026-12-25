export type Certificate = { id: number; title: string };

// two certificates per row; the one under the mouse grows and its neighbor shrinks
export default function CertificateGrid({ certificates }: { certificates: Certificate[] }) {
  // cut the list into pairs: [1,2,3,4] -> [[1,2],[3,4]]
  const rows: Certificate[][] = [];
  for (let i = 0; i < certificates.length; i += 2) rows.push(certificates.slice(i, i + 2));

  return (
    <div className="flex w-full max-w-6xl flex-col gap-3 px-6">
      {rows.map((row) => (
        // the row keeps one height, so nothing below it jumps on hover
        <ul key={row[0].id} className="group/row flex h-80 items-end gap-3">
          {row.map((certificate) => (
            // navy box = placeholder for the real picture
            <li
              key={certificate.id}
              className="flex h-72 flex-1 items-center justify-center rounded-3xl bg-[#0F2F75] text-white transition-all duration-300 group-has-[li:hover]/row:h-56 hover:h-80! hover:flex-[1.5] motion-reduce:transition-none"
            >
              {certificate.title}
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
