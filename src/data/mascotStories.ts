export interface MascotStory {
  mascotId: string;
  folkloreTitle: string;
  folklore: string;
  origin: string;
  population: string;
  currentCondition: string;
  source: string;
  photos: [string, string];
}

export const MASCOT_STORIES: Record<string, MascotStory> = {
  jalu: {
    mascotId: "jalu",
    folkloreTitle: "Sang Pengawas Langit yang Menginspirasi Garuda",
    folklore:
      "Elang jawa punya jambul tinggi yang khas dan sering dikaitkan dengan sosok mitologi Garuda. Sejak 1992, burung endemik Jawa ini juga ditetapkan jadi maskot satwa langka Indonesia.",
    origin:
      "Hutan hujan tropika dan perbukitan berhutan di Pulau Jawa (seperti Ujung Kulon, Gunung Gede Pangrango, Meru Betiri, hingga Semenanjung Blambangan Purwo).",
    population:
      "Diperkirakan sekitar 600–1.000 ekor (sekitar 137–188 pasang) yang menyebar jarang-jarang.",
    currentCondition:
      "Berstatus Terancam / Endangered (IUCN 3.1) dan dilindungi undang-undang karena penyusutan hutan akibat pembalakan/alih fungsi lahan serta perburuan untuk satwa peliharaan.",
    source: "Wikipedia bahasa Indonesia — Elang jawa",
    photos: [
      "/images/animals/jalu-real.jpg",
      "/images/animals/jalu-real-2.jpg",
    ],
  },
  opi: {
    mascotId: "opi",
    folkloreTitle: "Penjaga Pohon Tinggi di Rimba Nusantara",
    folklore:
      "Dijuluki 'manusia hutan' atau mawas, orang utan adalah primata super cerdas yang paling betah di pepohonan, bikin sarang tidur tiap malam, dan jago pakai ranting atau daun buat bantu aktivitasnya.",
    origin:
      "Hutan hujan tropis Indonesia dan Malaysia (saat ini di sebagian Kalimantan dan Sumatra, meliputi orang utan kalimantan, sumatra, dan tapanuli).",
    population:
      "Tersebar di kantong-kantong habitat yang terfragmentasi (pada catatan Wikipedia disebutkan perkiraan berbeda tiap spesies/periode, misalnya studi 2016 mencatat sekitar 14.613 orang utan sumatra liar dan orang utan tapanuli diperkirakan kurang dari 800 ekor).",
    currentCondition:
      "Ketiga spesies orang utan masuk kategori terancam kritis akibat deforestasi (seperti pembukaan lahan sawit dan pembalakan), perburuan liar, konflik dengan manusia, dan perdagangan ilegal—diimbangi upaya konservasi serta rehabilitasi.",
    source: "Wikipedia bahasa Indonesia — Orang utan",
    photos: [
      "/images/animals/opi-real.JPG",
      "/images/animals/opi-real-2.jpg",
    ],
  },
  titi: {
    mascotId: "titi",
    folkloreTitle: "Primata Mini Bermata Besar dari Hutan Sulawesi",
    folklore:
      "Tarsius adalah primata berukuran kecil yang hidup di hutan dan berburu serangga serta vertebrata kecil; pada teks yang dibagikan dibahas genus Tarsius yang seluruh spesiesnya ada di Pulau Sulawesi (dengan beberapa revisi taksonomi ke Cephalopachus dan Carlito sejak 2010).",
    origin:
      "Pulau Sulawesi (seperti Sulawesi Utara, Sulawesi Tengah, Sulawesi Selatan, dan Sulawesi Timur).",
    population:
      "Sebagian besar estimasi jumlah populasinya belum diketahui pasti dan cenderung menurun (pada tabel yang dibagikan, misalnya Tarsius bunsing diperkirakan sekitar 10.000–20.000 ekor).",
    currentCondition:
      "Banyak spesiesnya berstatus VU (Vulnerable), EN (Endangered), hingga CR (Critically Endangered) menurut IUCN pada tabel tersebut, dengan populasi yang terus menurun akibat hilangnya habitat hutan.",
    source: "Wikipedia bahasa Indonesia — Tarsius",
    photos: [
      "/images/animals/titi-real.jpg",
      "/images/animals/titi-real-2.jpg",
    ],
  },
  bimo: {
    mascotId: "bimo",
    folkloreTitle: "Raksasa Penjaga Hutan di Tanah Sumatra",
    folklore:
      "Gajah sumatra adalah mamalia darat terbesar di Indonesia yang bisa hidup sampai sekitar 70 tahun. Lewat kebiasaannya makan dan menjelajah, ia ikut menyebarkan biji tumbuhan agar hutan tetap lestari.",
    origin:
      "Pulau Sumatra (hutan rawa, gambut, hujan dataran rendah, dan perbukitan/pegunungan rendah, seperti Way Kambas, Tesso Nilo, Gunung Leuser, dan Bukit Barisan).",
    population:
      "Estimasi terbaru sekitar 924–1.359 ekor di alam liar (data KLHK sekitar 2020), turun dari estimasi 2.400–2.800 ekor pada 2007.",
    currentCondition:
      "Berstatus Kritis / Critically Endangered (CR) sejak 2011 akibat hilangnya dan terpecahnya habitat (terutama karena konversi lahan menjadi perkebunan kelapa sawit), konflik manusia–gajah, serta perburuan gading—dengan upaya perlindungan di kawasan konservasi.",
    source: "Wikipedia bahasa Indonesia — Gajah sumatra",
    photos: [
      "/images/animals/bimo-real.jpg",
      "/images/animals/bimo-real-2.jpg",
    ],
  },
};