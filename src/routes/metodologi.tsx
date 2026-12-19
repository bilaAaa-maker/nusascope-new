import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/metodologi")({
  head: () => ({
    meta: [
      { title: "Metodologi" },
      { name: "description", content: "Cara NUSASCOPE memilih isu, menilai sumber, menyusun artikel, dan membuat kuis, beserta keterbatasan prototipe." },
      { property: "og:title", content: "Metodologi" },
      { property: "og:description", content: "Bagaimana NUSASCOPE memilih dan menyajikan informasi." },
    ],
  }),
  component: Metodologi,
});

const SECTIONS = [
  { t: "Mengapa literasi berita penting?", p: "Setiap hari kita menerima banyak informasi dari media sosial, grup percakapan, dan situs berita. Tidak semuanya akurat. Literasi berita adalah kemampuan untuk memahami isi berita, mengecek asal-usulnya, dan membedakan fakta dari dugaan atau opini. Kemampuan ini membantu pelajar mengambil keputusan dengan lebih baik dan tidak mudah ikut menyebarkan informasi yang keliru." },
  { t: "Bagaimana isu dipilih?", p: "Kami memilih sejumlah kecil peristiwa yang terdokumentasi dengan baik dan mewakili beberapa wilayah serta kategori, seperti bencana, lingkungan, pendidikan, dan pembangunan. Kami sengaja tidak mengisi situs dengan banyak berita hanya agar terlihat penuh. Setiap isu dipilih karena relevan bagi pelajar dan bisa dijelaskan dengan sumber yang dapat ditelusuri." },
  { t: "Bagaimana sumber dinilai?", p: "Kami mengutamakan lembaga resmi, laporan ilmiah, dan media yang kredibel. Pada versi demonstrasi ini, sebagian besar rujukan berupa artikel ensiklopedia yang memuat daftar sumber primer, ditambah beranda lembaga resmi terkait. Jenis setiap sumber ditulis dengan jelas agar pembaca bisa menilai sendiri. Tautan yang hanya menuju beranda lembaga ditandai sebagai beranda, bukan laporan spesifik. Sebuah tautan saja tidak membuat isu otomatis terverifikasi." },
  { t: "Bagaimana artikel disusun?", p: "Artikel ditulis sebagai paragraf yang saling terhubung, bukan daftar poin. Alurnya biasanya dimulai dari apa yang terjadi, lalu latar belakang, dampak, perkembangan, dan refleksi. Istilah sulit dijelaskan dengan bahasa sederhana. Kami juga berusaha menandai mana yang fakta, mana yang dugaan para ahli, dan mana yang masih berupa rencana atau target." },
  { t: "Bagaimana konten dicek dan diperbarui?", p: "Setiap isu memiliki tanggal peristiwa, tanggal publikasi awal, dan tanggal pengecekan konten. Status seperti Aktual, Diperbarui, Arsip, atau Belum diverifikasi diberikan berdasarkan data redaksi, bukan karena isu tampil di beranda. Saat ini semua isu berstatus Arsip karena merupakan peristiwa lampau yang perkembangan terbarunya belum ditelusuri ulang." },
  { t: "Bagaimana kuis mendukung pembelajaran?", p: "Setiap isu memiliki lima pertanyaan yang hanya didasarkan pada isi artikel. Pertanyaannya tidak sekadar menguji hafalan, tetapi juga mengajak pembaca membedakan fakta dari klaim yang tidak didukung dan menilai kredibilitas sumber. Setelah menjawab, pembaca langsung melihat penjelasan dan bisa mengulang kuis." },
];

function Metodologi() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm font-semibold text-brand-red">Metodologi</p>
      <h1 className="mt-1 text-4xl font-black md:text-5xl">Cara kami memilih dan menyajikan informasi</h1>
      <div className="article-prose mt-8">
        {SECTIONS.map((s) => (
          <section key={s.t}>
            <h3>{s.t}</h3>
            <p>{s.p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
