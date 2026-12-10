/**
 * VirtLab Biodiesel — script.js
 * Interactive Virtual Laboratory
 * ============================================================
 */
'use strict';

// ============================================================
// STATE
// ============================================================
const S = {
  student: null,
  currentScreen: 'login',
  currentStage: 0,
  stages: [],          // per-stage: { unlocked, completed, tasks[] }
  benchObjects: [],    // objects currently on the bench
  selectedObjId: null,
  quizAnswers: new Array(10).fill(null),
  quizSubmitted: false,
  quizScore: 0,
  quizCurrentQ: 0,
  apdChecked: new Set(),
  pourComplete: false,
  thermoRunning: false,
  thermoInterval: null,
  thermoValue: 25,
  thermoData: [],
  reactionTriggered: false,
  separationViewed: false,
};

// ============================================================
// STAGE DEFINITIONS
// ============================================================
const STAGES = [
  {
    id: 0, label: 'Intro Lab', title: 'Tahap 0 — Pengenalan Laboratorium',
    icon: '🏛️',
    instruction: 'Jelajahi laboratorium virtual. Klik setiap alat di meja untuk mengetahui nama dan fungsinya. Pastikan kamu membuka panel K3.',
    tasks: [
      { id: 't0a', label: 'Klik gelas beker dan baca fungsinya' },
      { id: 't0b', label: 'Klik erlenmeyer dan baca fungsinya' },
      { id: 't0c', label: 'Buka panel K3 dan pilih APD' },
      { id: 't0d', label: 'Kenali 3 simbol bahaya laboratorium' },
    ],
    defaultBench: ['beaker','erlenmeyer','thermometer'],
    hint: 'Klik objek yang ada di meja. Setelah membaca info, klik "Tandai Selesai" untuk mencatat progresmu. Buka panel K3 dengan tombol "🛡️ K3" di bawah.',
  },
  {
    id: 1, label: 'Minyak', title: 'Tahap 1 — Pengamatan Minyak Jelantah',
    icon: '🛢️',
    instruction: 'Ambil botol minyak jelantah dari rak, seret ke meja. Lakukan simulasi menuang ke dalam gelas beker.',
    tasks: [
      { id: 't1a', label: 'Tambahkan botol minyak jelantah ke meja' },
      { id: 't1b', label: 'Jalankan simulasi menuang minyak' },
      { id: 't1c', label: 'Amati perubahan warna dalam gelas' },
      { id: 't1d', label: 'Baca informasi karakteristik minyak jelantah' },
    ],
    defaultBench: ['beaker','oil-bottle'],
    hint: 'Tambahkan botol minyak jelantah dari rak, lalu klik botol tersebut dan tekan "Simulasi Tuang" untuk memulai animasi menuang.',
  },
  {
    id: 2, label: 'Peralatan', title: 'Tahap 2 — Pengenalan Peralatan',
    icon: '🔬',
    instruction: 'Tambahkan minimal 4 alat laboratorium yang berbeda ke meja. Klik setiap alat untuk mempelajari fungsinya.',
    tasks: [
      { id: 't2a', label: 'Tambahkan gelas ukur ke meja' },
      { id: 't2b', label: 'Tambahkan tabung reaksi ke meja' },
      { id: 't2c', label: 'Tambahkan corong ke meja' },
      { id: 't2d', label: 'Baca fungsi 4 alat berbeda' },
    ],
    defaultBench: ['beaker','erlenmeyer'],
    hint: 'Klik tombol "+" pada setiap alat di rak kiri, atau seret alat ke meja. Klik alat di meja untuk membaca info dan menyelesaikan aktivitas.',
  },
  {
    id: 3, label: 'Suhu', title: 'Tahap 3 — Pengamatan Suhu',
    icon: '🌡️',
    instruction: 'Tambahkan termometer ke meja. Jalankan pengamatan suhu, amati angka yang berubah dan grafik yang terbentuk.',
    tasks: [
      { id: 't3a', label: 'Tambahkan termometer ke meja' },
      { id: 't3b', label: 'Jalankan simulasi pengamatan suhu' },
      { id: 't3c', label: 'Amati perubahan angka suhu' },
      { id: 't3d', label: 'Baca kesimpulan pengamatan suhu' },
    ],
    defaultBench: ['beaker','thermometer'],
    hint: 'Tambahkan termometer dari rak, lalu klik termometer di meja dan tekan "Mulai Pengamatan Suhu" untuk melihat simulasi termometer digital.',
  },
  {
    id: 4, label: 'Reaksi', title: 'Tahap 4 — Reaksi Transesterifikasi',
    icon: '⚗️',
    instruction: 'Jalankan animasi konseptual reaksi transesterifikasi. Klik setiap komponen untuk mempelajarinya.',
    tasks: [
      { id: 't4a', label: 'Buka animasi reaksi transesterifikasi' },
      { id: 't4b', label: 'Klik komponen trigliserida' },
      { id: 't4c', label: 'Klik komponen katalis' },
      { id: 't4d', label: 'Lihat produk biodiesel dan gliserol terbentuk' },
    ],
    defaultBench: ['beaker','erlenmeyer','catalyst-bottle'],
    hint: 'Klik tombol "Mulai Animasi Reaksi" di panel bawah. Setelah animasi berjalan, klik setiap molekul yang muncul untuk mempelajarinya.',
  },
  {
    id: 5, label: 'Hasil', title: 'Tahap 5 — Pengamatan Hasil',
    icon: '🧪',
    instruction: 'Amati ilustrasi pemisahan dua lapisan cairan. Klik lapisan biodiesel dan gliserol untuk membaca karakteristiknya.',
    tasks: [
      { id: 't5a', label: 'Lihat visualisasi pemisahan biodiesel-gliserol' },
      { id: 't5b', label: 'Klik lapisan biodiesel (atas) dan baca info' },
      { id: 't5c', label: 'Klik lapisan gliserol (bawah) dan baca info' },
      { id: 't5d', label: 'Baca kesimpulan perbandingan produk' },
    ],
    defaultBench: ['separator-funnel','product-bottle'],
    hint: 'Klik tombol "Tampilkan Pemisahan" lalu klik masing-masing lapisan cairan pada visualisasi untuk mempelajarinya.',
  },
  {
    id: 6, label: 'Evaluasi', title: 'Tahap 6 — Evaluasi Akhir',
    icon: '📝',
    instruction: 'Semua tahap selesai! Kerjakan kuis evaluasi untuk mengukur pemahamanmu.',
    tasks: [
      { id: 't6a', label: 'Kerjakan kuis evaluasi 10 soal' },
      { id: 't6b', label: 'Lihat pembahasan jawaban' },
      { id: 't6c', label: 'Lihat laporan nilai akhir' },
    ],
    defaultBench: [],
    hint: 'Tekan tombol "Ke Evaluasi" di bawah untuk mengerjakan kuis akhir. Setelah selesai, lihat laporan nilai di menu Hasil.',
  },
];

// ============================================================
// TOOLS / INVENTORY DATA
// ============================================================
const TOOLS = [
  {
    id: 'beaker', name: 'Gelas Beker', cat: 'peralatan',
    icon: '🥛',
    desc: 'Wadah silinder terbuka dengan bibir tuang. Digunakan untuk menampung, memanaskan, dan mencampur larutan.',
    fungsi: 'Menampung sampel cairan, memanaskan larutan, dan mencampur zat.',
    safety: null,
    svgKey: 'beaker',
    actions: ['info', 'task-read'],
  },
  {
    id: 'erlenmeyer', name: 'Erlenmeyer', cat: 'peralatan',
    icon: '⚗️',
    desc: 'Labu berbentuk kerucut dengan leher sempit. Cocok untuk mengocok larutan tanpa tumpah dan memanaskan.',
    fungsi: 'Menyimpan, mencampur, dan memanaskan larutan. Leher sempit meminimalkan penguapan.',
    safety: null,
    svgKey: 'erlenmeyer',
    actions: ['info', 'task-read'],
  },
  {
    id: 'thermometer', name: 'Termometer Digital', cat: 'peralatan',
    icon: '🌡️',
    desc: 'Instrumen pengukur suhu digital dengan sensor presisi. Menampilkan suhu dalam satuan Celsius.',
    fungsi: 'Mengukur suhu sampel atau lingkungan secara akurat.',
    safety: null,
    svgKey: 'thermometer',
    actions: ['info', 'task-read', 'start-thermo'],
  },
  {
    id: 'graduated-cylinder', name: 'Gelas Ukur', cat: 'peralatan',
    icon: '📏',
    desc: 'Tabung silinder berskala untuk mengukur volume cairan secara akurat.',
    fungsi: 'Mengukur volume cairan dengan presisi lebih tinggi dari gelas beker.',
    safety: null,
    svgKey: 'cylinder',
    actions: ['info', 'task-read'],
  },
  {
    id: 'test-tube', name: 'Tabung Reaksi', cat: 'peralatan',
    icon: '🧪',
    desc: 'Tabung kaca silinder tertutup satu ujungnya. Untuk mereaksikan larutan dalam volume kecil.',
    fungsi: 'Mereaksikan zat dalam skala kecil, mengamati perubahan kimia.',
    safety: 'Gunakan penjepit saat memanaskan. Jangan mengarahkan mulut tabung ke orang lain.',
    svgKey: 'testtube',
    actions: ['info', 'task-read'],
  },
  {
    id: 'funnel', name: 'Corong', cat: 'peralatan',
    icon: '🔺',
    desc: 'Alat berbentuk kerucut untuk memudahkan penuangan cairan atau menyaring dengan kertas saring.',
    fungsi: 'Membantu menuang cairan ke wadah bermulut sempit; kombinasi dengan kertas saring untuk filtrasi.',
    safety: null,
    svgKey: 'funnel',
    actions: ['info', 'task-read'],
  },
  {
    id: 'separator-funnel', name: 'Corong Pemisah', cat: 'peralatan',
    icon: '🔽',
    desc: 'Corong berwadah dengan keran untuk memisahkan dua lapisan cairan berbeda densitas.',
    fungsi: 'Memisahkan dua fasa cairan yang tidak bercampur. Relevan untuk memisahkan biodiesel dari gliserol secara konseptual.',
    safety: 'Lepas tekanan internal secara berkala saat mengocok. Tutup selalu terpasang.',
    svgKey: 'sepfunnel',
    actions: ['info', 'task-read', 'show-separation'],
  },
  {
    id: 'stir-rod', name: 'Pengaduk Kaca', cat: 'peralatan',
    icon: '📌',
    desc: 'Batang kaca tipis untuk mengaduk larutan dan mencegah pembentukan gelembung.',
    fungsi: 'Mengaduk larutan secara manual untuk memastikan homogenitas.',
    safety: null,
    svgKey: 'stirrod',
    actions: ['info', 'task-read'],
  },
  {
    id: 'hot-plate', name: 'Hot Plate (Pemanas)', cat: 'peralatan',
    icon: '🔥',
    desc: 'Alat pemanas listrik dengan permukaan panas yang dapat diatur suhunya.',
    fungsi: 'Memanaskan larutan atau sampel pada suhu yang dapat dikontrol.',
    safety: 'Permukaan sangat panas. Gunakan sarung tangan tahan panas. Jangan letakkan bahan mudah terbakar di dekatnya.',
    svgKey: 'hotplate',
    actions: ['info', 'task-read'],
  },
  {
    id: 'balance', name: 'Timbangan Digital', cat: 'peralatan',
    icon: '⚖️',
    desc: 'Instrumen pengukur massa dengan ketelitian tinggi (0,01 gram).',
    fungsi: 'Mengukur massa bahan kimia atau sampel secara presisi.',
    safety: 'Letakkan di permukaan rata dan terlindung dari getaran.',
    svgKey: 'balance',
    actions: ['info', 'task-read'],
  },
  {
    id: 'oil-bottle', name: 'Minyak Jelantah (Sampel)', cat: 'bahan',
    icon: '🛢️',
    desc: 'Sampel minyak jelantah coklat gelap dengan kadar FFA tinggi. Digunakan sebagai objek pengamatan edukatif.',
    fungsi: 'Bahan baku simulasi konseptual. Menunjukkan karakteristik minyak terdegradasi.',
    safety: 'Objek edukatif. Dalam konteks nyata: jauhkan dari sumber api langsung.',
    svgKey: 'oilbottle',
    actions: ['info', 'task-read', 'pour-sim'],
  },
  {
    id: 'catalyst-bottle', name: 'Katalis (Objek Edukatif)', cat: 'bahan',
    icon: '⚡',
    desc: 'Representasi konseptual katalis yang digunakan dalam reaksi transesterifikasi.',
    fungsi: 'Mempercepat laju reaksi tanpa ikut terkonsumsi secara permanen.',
    safety: '⚠️ EDUKATIF: Katalis basa nyata bersifat korosif dan hanya boleh ditangani tenaga terlatih dengan APD lengkap.',
    svgKey: 'catalyst',
    actions: ['info', 'task-read', 'rxn-anim'],
  },
  {
    id: 'product-bottle', name: 'Biodiesel (Produk Simulasi)', cat: 'produk',
    icon: '🌿',
    desc: 'Produk utama simulasi transesterifikasi. Alkil ester asam lemak dengan sifat pembakaran menyerupai solar.',
    fungsi: 'Bahan bakar alternatif terbarukan hasil pemanfaatan minyak jelantah.',
    safety: 'Flash point > 130°C. Lebih aman dari solar dalam penyimpanan.',
    svgKey: 'productbottle',
    actions: ['info', 'task-read'],
  },
  {
    id: 'glycerol-bottle', name: 'Gliserol (Produk Samping)', cat: 'produk',
    icon: '💧',
    desc: 'Produk samping reaksi transesterifikasi. Cairan kental tidak berwarna, berguna dalam industri kosmetik.',
    fungsi: 'Produk samping bernilai ekonomis yang dimanfaatkan dalam sabun dan kosmetik.',
    safety: 'Bersifat relatif aman. Produk hasil simulasi konseptual.',
    svgKey: 'glycerolbottle',
    actions: ['info', 'task-read'],
  },
  {
    id: 'lab-coat', name: 'Jas Laboratorium', cat: 'keselamatan',
    icon: '🥼',
    desc: 'Pakaian pelindung panjang untuk menghindari paparan bahan kimia ke tubuh dan pakaian.',
    fungsi: 'APD utama yang melindungi tubuh dari tumpahan dan kontaminasi kimia.',
    safety: 'Wajib dipakai selama aktivitas laboratorium. Lepaskan sebelum keluar.',
    svgKey: 'labcoat',
    actions: ['info', 'task-read'],
  },
  {
    id: 'goggles', name: 'Kacamata Keselamatan', cat: 'keselamatan',
    icon: '🥽',
    desc: 'Pelindung mata mencakup seluruh area mata termasuk sisi samping dari percikan dan uap.',
    fungsi: 'Melindungi mata dari percikan bahan kimia dan partikel berbahaya.',
    safety: 'Berbeda dari kacamata biasa. Tidak dapat digantikan oleh kacamata minus/plus.',
    svgKey: 'goggles',
    actions: ['info', 'task-read'],
  },
  {
    id: 'gloves', name: 'Sarung Tangan Lab', cat: 'keselamatan',
    icon: '🧤',
    desc: 'Sarung tangan nitril tahan bahan kimia untuk melindungi tangan dari kontaminasi.',
    fungsi: 'Melindungi tangan dari paparan langsung bahan kimia.',
    safety: 'Periksa kebocoran sebelum pakai. Sarung tangan nitril lebih tahan kimia dari lateks.',
    svgKey: 'gloves',
    actions: ['info', 'task-read'],
  },
  {
    id: 'sample-vial', name: 'Wadah Sampel', cat: 'peralatan',
    icon: '🫙',
    desc: 'Vial kaca kecil untuk menyimpan sampel dalam jumlah sedikit.',
    fungsi: 'Menyimpan sampel kecil untuk pengamatan atau analisis.',
    safety: null,
    svgKey: 'vial',
    actions: ['info', 'task-read'],
  },
  {
    id: 'wash-bottle', name: 'Botol Semprot', cat: 'peralatan',
    icon: '🫗',
    desc: 'Botol plastik dengan nozzle untuk mencuci wadah atau peralatan dengan larutan pembersih.',
    fungsi: 'Membilas dan membersihkan peralatan dari sisa bahan kimia.',
    safety: 'Beri label isi botol. Jangan gunakan untuk bahan kimia berbahaya tanpa pelabelan.',
    svgKey: 'washbottle',
    actions: ['info', 'task-read'],
  },
  {
    id: 'clamp-stand', name: 'Statif & Klem', cat: 'peralatan',
    icon: '📐',
    desc: 'Penyangga besi dan klem untuk menahan peralatan pada posisi yang diperlukan.',
    fungsi: 'Menyangga labu, corong pemisah, kondenser, dan peralatan lain agar tidak jatuh.',
    safety: 'Pastikan klem terpasang kencang sebelum meletakkan peralatan berat.',
    svgKey: 'clampstand',
    actions: ['info', 'task-read'],
  },
];

// ============================================================
// QUIZ DATA
// ============================================================
const QUIZ = [
  { q:'Minyak jelantah terbentuk akibat proses pemanasan berulang yang menyebabkan…', opts:['Penurunan kadar asam lemak bebas','Peningkatan kadar FFA dan degradasi molekuler','Bertambahnya nutrisi dalam minyak','Menurunnya viskositas minyak'], ans:1, pem:'Pemanasan berulang memecah trigliserida menjadi FFA (asam lemak bebas) dan produk oksidasi, meningkatkan kadar FFA dan mendegradasi kualitas minyak.' },
  { q:'Reaksi kimia yang mengubah minyak jelantah menjadi biodiesel disebut…', opts:['Hidrolisis','Saponifikasi','Transesterifikasi','Esterifikasi sederhana'], ans:2, pem:'Transesterifikasi adalah pertukaran gugus ester antara trigliserida dan alkohol dengan bantuan katalis, menghasilkan alkil ester (biodiesel) dan gliserol.' },
  { q:'Produk samping dari reaksi transesterifikasi yang berguna untuk industri kosmetik adalah…', opts:['Metanol','Biodiesel','Gliserol','Katalis basa'], ans:2, pem:'Gliserol adalah produk samping transesterifikasi. Senyawa ini berguna sebagai pelembab dan bahan baku sabun serta produk kosmetik.' },
  { q:'Alasan biodiesel dan gliserol dapat dipisahkan setelah reaksi adalah…', opts:['Keduanya bereaksi kembali','Perbedaan densitas — biodiesel lebih ringan di atas','Biodiesel bersifat asam','Gliserol menguap'], ans:1, pem:'Biodiesel (~0,88 g/mL) lebih ringan dari gliserol (~1,26 g/mL), sehingga terbentuk dua lapisan yang dapat dipisahkan.' },
  { q:'Kadar FFA tinggi dalam minyak jelantah menunjukkan bahwa…', opts:['Minyak sangat baik untuk penggorengan','Minyak telah terdegradasi dan perlu pra-perlakuan','Minyak mengandung banyak omega-3','Proses transesterifikasi berlangsung lebih cepat'], ans:1, pem:'FFA tinggi menandakan degradasi minyak. Minyak demikian memerlukan pra-perlakuan esterifikasi asam sebelum transesterifikasi untuk mencegah saponifikasi.' },
  { q:'APD (Alat Pelindung Diri) di laboratorium berfungsi untuk…', opts:['Memenuhi formalitas','Melindungi praktikan dari risiko bahan kimia dan kecelakaan kerja','Supaya terlihat profesional','Mengukur bahan kimia'], ans:1, pem:'APD melindungi tubuh dari paparan langsung bahan kimia berbahaya melalui kulit, mata, dan saluran napas.' },
  { q:'Biodiesel disebut bahan bakar terbarukan karena…', opts:['Menghasilkan lebih banyak energi','Berbahan baku biologis yang dapat diperbarui','Ditemukan di negara tropis','Lebih murah dari solar'], ans:1, pem:'Berbahan baku tanaman atau lemak biologis yang terus dapat diproduksi, berbeda dari bahan bakar fosil yang cadangannya terbatas.' },
  { q:'Fungsi katalis dalam reaksi transesterifikasi adalah…', opts:['Menghasilkan biodiesel langsung','Menjadi sumber alkohol','Mempercepat laju reaksi tanpa ikut terkonsumsi permanen','Meningkatkan kadar FFA'], ans:2, pem:'Katalis menurunkan energi aktivasi sehingga reaksi berlangsung lebih cepat. Katalis tidak habis terkonsumsi — ini membedakannya dari reaktan.' },
  { q:'Manfaat utama pemanfaatan minyak jelantah sebagai biodiesel adalah…', opts:['Meningkatkan produksi minyak sawit','Mengurangi limbah sekaligus menghasilkan energi alternatif','Menggantikan seluruh energi fosil','Tidak ada manfaat signifikan'], ans:1, pem:'Pemanfaatan minyak jelantah mencegah pencemaran lingkungan dan menghasilkan energi alternatif yang mengurangi ketergantungan bahan bakar fosil.' },
  { q:'Corong pemisah relevan dalam proses pembuatan biodiesel karena…', opts:['Mengukur volume secara presisi','Memisahkan dua fasa cairan tidak bercampur berdasarkan perbedaan densitas','Menyimpan biodiesel jangka panjang','Memanaskan biodiesel'], ans:1, pem:'Corong pemisah digunakan untuk memisahkan biodiesel (lapisan atas) dari gliserol (lapisan bawah) berdasarkan perbedaan densitas keduanya.' },
];

// ============================================================
// SVG DEFINITIONS FOR LAB OBJECTS
// ============================================================
function getSVG(key, w, h) {
  const defs = {
    beaker: `<svg width="${w||52}" height="${h||64}" viewBox="0 0 52 64" fill="none">
      <path d="M8 8 L6 56 Q6 62 26 62 Q46 62 46 56 L44 8 Z" fill="rgba(59,130,246,.15)" stroke="#3b82f6" stroke-width="1.5"/>
      <rect x="8" y="38" width="36" height="20" fill="rgba(245,158,11,.35)" clip-path="url(#bc)"/>
      <clipPath id="bc"><path d="M8 8 L6 56 Q6 62 26 62 Q46 62 46 56 L44 8 Z"/></clipPath>
      <line x1="8" y1="45" x2="14" y2="45" stroke="#3b82f6" stroke-width="1" opacity=".5"/>
      <line x1="8" y1="38" x2="14" y2="38" stroke="#3b82f6" stroke-width="1" opacity=".5"/>
      <line x1="8" y1="31" x2="14" y2="31" stroke="#3b82f6" stroke-width="1" opacity=".5"/>
      <path d="M6 8 Q26 4 46 8" fill="none" stroke="#3b82f6" stroke-width="1.5"/>
    </svg>`,
    erlenmeyer: `<svg width="${w||48}" height="${h||64}" viewBox="0 0 48 64" fill="none">
      <path d="M18 4 L18 24 L4 56 Q4 62 24 62 Q44 62 44 56 L30 24 L30 4 Z" fill="rgba(16,185,129,.15)" stroke="#10b981" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="6" y="42" width="36" height="18" fill="rgba(16,185,129,.35)" clip-path="url(#ec)"/>
      <clipPath id="ec"><path d="M4 56 Q4 62 24 62 Q44 62 44 56 L30 24 L18 24 Z"/></clipPath>
      <rect x="17" y="2" width="14" height="4" rx="2" fill="#10b981" opacity=".4"/>
      <circle cx="14" cy="50" r="2" fill="white" opacity=".4"/>
      <circle cx="30" cy="47" r="1.5" fill="white" opacity=".3"/>
    </svg>`,
    thermometer: `<svg width="${w||24}" height="${h||72}" viewBox="0 0 24 72" fill="none">
      <rect x="9" y="4" width="6" height="52" rx="3" fill="rgba(255,255,255,.1)" stroke="#94a3b8" stroke-width="1.2"/>
      <rect x="10.5" y="8" width="3" height="40" rx="1.5" fill="rgba(239,68,68,.5)"/>
      <rect x="10.5" y="20" width="3" height="28" rx="1.5" fill="#ef4444"/>
      <circle cx="12" cy="62" r="8" fill="#ef4444" stroke="rgba(255,255,255,.2)" stroke-width="1"/>
      <line x1="15" y1="20" x2="18" y2="20" stroke="#94a3b8" stroke-width="1"/>
      <line x1="15" y1="30" x2="18" y2="30" stroke="#94a3b8" stroke-width="1"/>
      <line x1="15" y1="40" x2="18" y2="40" stroke="#94a3b8" stroke-width="1"/>
    </svg>`,
    cylinder: `<svg width="${w||36}" height="${h||72}" viewBox="0 0 36 72" fill="none">
      <path d="M6 8 L4 64 Q4 70 18 70 Q32 70 32 64 L30 8" fill="rgba(147,197,253,.2)" stroke="#3b82f6" stroke-width="1.5"/>
      <ellipse cx="18" cy="8" rx="12" ry="4" fill="none" stroke="#3b82f6" stroke-width="1.5"/>
      <rect x="5" y="42" width="26" height="22" fill="rgba(59,130,246,.25)" clip-path="url(#cyc)"/>
      <clipPath id="cyc"><path d="M6 8 L4 64 Q4 70 18 70 Q32 70 32 64 L30 8"/></clipPath>
      <line x1="6" y1="42" x2="11" y2="42" stroke="#3b82f6" stroke-width="1" opacity=".6"/>
      <line x1="6" y1="52" x2="11" y2="52" stroke="#3b82f6" stroke-width="1" opacity=".6"/>
      <line x1="6" y1="62" x2="11" y2="62" stroke="#3b82f6" stroke-width="1" opacity=".6"/>
    </svg>`,
    testtube: `<svg width="${w||24}" height="${h||68}" viewBox="0 0 24 68" fill="none">
      <path d="M6 4 L6 52 Q6 64 12 64 Q18 64 18 52 L18 4" fill="rgba(167,139,250,.2)" stroke="#8b5cf6" stroke-width="1.5"/>
      <rect x="7" y="40" width="10" height="18" fill="rgba(139,92,246,.4)" clip-path="url(#ttc)"/>
      <clipPath id="ttc"><path d="M6 4 L6 52 Q6 64 12 64 Q18 64 18 52 L18 4"/></clipPath>
      <rect x="4" y="2" width="16" height="4" rx="2" fill="#8b5cf6" opacity=".3"/>
    </svg>`,
    funnel: `<svg width="${w||44}" height="${h||56}" viewBox="0 0 44 56" fill="none">
      <path d="M4 4 L40 4 L28 36 L28 52 L16 52 L16 36 Z" fill="rgba(16,185,129,.15)" stroke="#10b981" stroke-width="1.5" stroke-linejoin="round"/>
    </svg>`,
    sepfunnel: `<svg width="${w||44}" height="${h||80}" viewBox="0 0 44 80" fill="none">
      <path d="M6 4 L38 4 L38 52 Q38 60 22 60 Q6 60 6 52 L6 4 Z" fill="rgba(59,130,246,.15)" stroke="#3b82f6" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="7" y="34" width="30" height="22" fill="rgba(167,139,250,.35)" clip-path="url(#sfc1)"/>
      <rect x="7" y="22" width="30" height="12" fill="rgba(16,185,129,.35)" clip-path="url(#sfc2)"/>
      <clipPath id="sfc1"><rect x="6" y="4" width="32" height="56"/></clipPath>
      <clipPath id="sfc2"><rect x="6" y="4" width="32" height="56"/></clipPath>
      <rect x="18" y="60" width="8" height="12" rx="2" fill="#3b82f6" opacity=".5"/>
      <circle cx="22" cy="74" r="4" fill="#3b82f6" opacity=".4"/>
      <text x="22" y="30" text-anchor="middle" fill="rgba(16,185,129,.8)" font-size="6" font-weight="bold">BD</text>
      <text x="22" y="48" text-anchor="middle" fill="rgba(167,139,250,.9)" font-size="6" font-weight="bold">GL</text>
    </svg>`,
    stirrod: `<svg width="${w||12}" height="${h||72}" viewBox="0 0 12 72" fill="none">
      <rect x="4" y="2" width="4" height="68" rx="2" fill="rgba(147,197,253,.4)" stroke="#3b82f6" stroke-width="1"/>
    </svg>`,
    hotplate: `<svg width="${w||72}" height="${h||52}" viewBox="0 0 72 52" fill="none">
      <rect x="4" y="20" width="64" height="28" rx="4" fill="#1e3a5f" stroke="#334155" stroke-width="1.5"/>
      <rect x="8" y="24" width="56" height="20" rx="3" fill="#0f1f35"/>
      <ellipse cx="36" cy="12" rx="22" ry="8" fill="rgba(239,68,68,.2)" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="4 3"/>
      <circle cx="20" cy="38" r="4" fill="#ef4444" opacity=".7"/>
      <circle cx="52" cy="38" r="3" fill="#10b981" opacity=".7"/>
    </svg>`,
    balance: `<svg width="${w||72}" height="${h||52}" viewBox="0 0 72 52" fill="none">
      <rect x="8" y="34" width="56" height="14" rx="3" fill="#1e3a5f" stroke="#334155" stroke-width="1.5"/>
      <rect x="14" y="22" width="44" height="14" rx="2" fill="#0f1f35" stroke="#334155" stroke-width="1"/>
      <rect x="16" y="24" width="40" height="10" rx="1" fill="#10b981" opacity=".15"/>
      <text x="36" y="32" text-anchor="middle" fill="#10b981" font-size="7" font-weight="bold">0.00 g</text>
      <line x1="36" y1="34" x2="36" y2="22" stroke="#334155" stroke-width="1"/>
    </svg>`,
    oilbottle: `<svg width="${w||36}" height="${h||72}" viewBox="0 0 36 72" fill="none">
      <rect x="10" y="8" width="16" height="52" rx="3" fill="rgba(120,53,15,.8)" stroke="#92400e" stroke-width="1.5"/>
      <rect x="11" y="40" width="14" height="18" rx="1" fill="rgba(180,83,9,.7)"/>
      <rect x="13" y="4" width="10" height="6" rx="2" fill="#b45309" stroke="#92400e" stroke-width="1"/>
      <rect x="14" y="2" width="8" height="4" rx="1" fill="#78350f"/>
      <text x="18" y="30" text-anchor="middle" fill="rgba(254,243,199,.7)" font-size="5" font-weight="bold">UCO</text>
    </svg>`,
    catalyst: `<svg width="${w||32}" height="${h||64}" viewBox="0 0 32 64" fill="none">
      <rect x="6" y="8" width="20" height="48" rx="4" fill="rgba(245,158,11,.2)" stroke="#f59e0b" stroke-width="1.5"/>
      <rect x="7" y="38" width="18" height="16" rx="2" fill="rgba(245,158,11,.4)"/>
      <rect x="10" y="4" width="12" height="6" rx="2" fill="#f59e0b" opacity=".6"/>
      <text x="16" y="28" text-anchor="middle" fill="rgba(255,255,255,.7)" font-size="5" font-weight="bold">CAT</text>
      <circle cx="16" cy="20" r="3" fill="#f59e0b" opacity=".5"/>
    </svg>`,
    productbottle: `<svg width="${w||36}" height="${h||72}" viewBox="0 0 36 72" fill="none">
      <rect x="8" y="8" width="20" height="52" rx="4" fill="rgba(16,185,129,.2)" stroke="#10b981" stroke-width="1.5"/>
      <rect x="9" y="38" width="18" height="20" rx="2" fill="rgba(16,185,129,.5)"/>
      <rect x="12" y="4" width="12" height="6" rx="2" fill="#10b981" opacity=".6"/>
      <text x="18" y="28" text-anchor="middle" fill="rgba(255,255,255,.8)" font-size="5" font-weight="bold">B100</text>
    </svg>`,
    glycerolbottle: `<svg width="${w||32}" height="${h||64}" viewBox="0 0 32 64" fill="none">
      <rect x="6" y="8" width="20" height="48" rx="4" fill="rgba(100,116,139,.2)" stroke="#94a3b8" stroke-width="1.5"/>
      <rect x="7" y="38" width="18" height="16" rx="2" fill="rgba(100,116,139,.4)"/>
      <rect x="10" y="4" width="12" height="6" rx="2" fill="#94a3b8" opacity=".6"/>
      <text x="16" y="28" text-anchor="middle" fill="rgba(255,255,255,.7)" font-size="5" font-weight="bold">GL</text>
    </svg>`,
    labcoat: `<svg width="${w||44}" height="${h||56}" viewBox="0 0 44 56" fill="none">
      <path d="M10 6 Q6 10 6 20 L4 52 Q4 56 10 56 L34 56 Q40 56 40 52 L38 20 Q38 10 34 6 Z" fill="rgba(241,245,249,.5)" stroke="#94a3b8" stroke-width="1.5"/>
      <path d="M10 6 Q16 2 22 2 Q28 2 34 6" fill="none" stroke="#94a3b8" stroke-width="1.5"/>
      <line x1="22" y1="2" x2="22" y2="56" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3 3"/>
    </svg>`,
    goggles: `<svg width="${w||52}" height="${h||32}" viewBox="0 0 52 32" fill="none">
      <path d="M4 16 Q4 8 12 8 L20 8 Q26 8 26 16 Q26 24 20 24 L12 24 Q4 24 4 16 Z" fill="#dbeafe" stroke="#3b82f6" stroke-width="1.5"/>
      <path d="M26 16 Q26 8 32 8 L40 8 Q48 8 48 16 Q48 24 40 24 L32 24 Q26 24 26 16 Z" fill="#dbeafe" stroke="#3b82f6" stroke-width="1.5"/>
      <line x1="2" y1="14" x2="4" y2="16" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="50" y1="14" x2="48" y2="16" stroke="#3b82f6" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,
    gloves: `<svg width="${w||44}" height="${h||52}" viewBox="0 0 44 52" fill="none">
      <path d="M10 16 L6 46 Q6 52 16 52 L28 52 Q36 52 36 46 L32 16 Q28 6 22 6 Q16 6 10 16 Z" fill="rgba(187,247,208,.6)" stroke="#10b981" stroke-width="1.5"/>
      <path d="M14 16 L12 6 Q12 2 17 2 Q22 2 22 6 L22 16" fill="rgba(134,239,172,.7)" stroke="#10b981" stroke-width="1"/>
      <path d="M22 16 L22 4 Q22 1 27 1 Q32 1 32 4 L32 16" fill="rgba(134,239,172,.7)" stroke="#10b981" stroke-width="1"/>
      <path d="M32 16 L32 7 Q32 3 36 3 Q40 3 40 7 L38 16" fill="rgba(134,239,172,.7)" stroke="#10b981" stroke-width="1"/>
    </svg>`,
    vial: `<svg width="${w||20}" height="${h||52}" viewBox="0 0 20 52" fill="none">
      <path d="M4 6 L4 44 Q4 50 10 50 Q16 50 16 44 L16 6" fill="rgba(167,139,250,.2)" stroke="#8b5cf6" stroke-width="1.2"/>
      <rect x="5" y="34" width="10" height="10" fill="rgba(139,92,246,.4)"/>
      <rect x="3" y="3" width="14" height="4" rx="2" fill="#8b5cf6" opacity=".4"/>
    </svg>`,
    washbottle: `<svg width="${w||36}" height="${h||64}" viewBox="0 0 36 64" fill="none">
      <path d="M8 14 L6 54 Q6 62 18 62 Q30 62 30 54 L28 14 Z" fill="rgba(59,130,246,.15)" stroke="#3b82f6" stroke-width="1.5"/>
      <path d="M18 4 Q12 8 10 14" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round"/>
      <circle cx="18" cy="4" r="3" fill="#3b82f6" opacity=".5"/>
    </svg>`,
    clampstand: `<svg width="${w||44}" height="${h||72}" viewBox="0 0 44 72" fill="none">
      <rect x="18" y="4" width="4" height="62" rx="2" fill="#475569"/>
      <rect x="4" y="62" width="36" height="6" rx="2" fill="#334155"/>
      <rect x="14" y="22" width="22" height="5" rx="2" fill="#64748b"/>
      <circle cx="36" cy="24" r="4" fill="none" stroke="#94a3b8" stroke-width="1.5"/>
    </svg>`,
  };
  return defs[key] || `<svg width="${w||40}" height="${h||40}" viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="18" fill="rgba(100,116,139,.2)" stroke="#94a3b8" stroke-width="1.5"/><text x="20" y="25" text-anchor="middle" fill="white" font-size="14">${key.charAt(0).toUpperCase()}</text></svg>`;
}

// ============================================================
// UTILITY
// ============================================================
function toast(msg, type = 'info') {
  const wrap = document.getElementById('toast-wrap');
  const el = document.createElement('div');
  el.className = `toast ${type === 'success' ? 'ok' : type === 'error' ? 'err' : type === 'warning' ? 'warn' : ''}`;
  const icons = { success:'✅', error:'❌', warning:'⚠️', info:'ℹ️' };
  el.innerHTML = `<span>${icons[type]||'ℹ️'}</span><span>${msg}</span>`;
  wrap.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 350); }, 3000);
}

function setLoader(show) {
  document.getElementById('global-loader').classList.toggle('hidden', !show);
}

function saveState() {
  if (!S.student) return;
  const key = `vlab2_${S.student.nis}`;
  localStorage.setItem(key, JSON.stringify({
    stages: S.stages,
    quizAnswers: S.quizAnswers,
    quizSubmitted: S.quizSubmitted,
    quizScore: S.quizScore,
    currentStage: S.currentStage,
    pourComplete: S.pourComplete,
    reactionTriggered: S.reactionTriggered,
    separationViewed: S.separationViewed,
  }));
}

function loadState() {
  if (!S.student) return;
  const raw = localStorage.getItem(`vlab2_${S.student.nis}`);
  if (raw) {
    try {
      const d = JSON.parse(raw);
      S.stages = d.stages || initStages();
      S.quizAnswers = d.quizAnswers || new Array(10).fill(null);
      S.quizSubmitted = d.quizSubmitted || false;
      S.quizScore = d.quizScore || 0;
      S.currentStage = d.currentStage || 0;
      S.pourComplete = d.pourComplete || false;
      S.reactionTriggered = d.reactionTriggered || false;
      S.separationViewed = d.separationViewed || false;
    } catch { S.stages = initStages(); }
  } else {
    S.stages = initStages();
  }
}

function initStages() {
  return STAGES.map((s, i) => ({
    id: s.id,
    unlocked: i === 0,
    completed: false,
    tasks: s.tasks.map(() => false),
  }));
}

function getTaskDone(stageIdx) {
  return S.stages[stageIdx].tasks.filter(Boolean).length;
}

function calcProgress() {
  const done = S.stages.filter(s => s.completed).length;
  return Math.round((done / STAGES.length) * 100);
}

function calcPractScore() {
  let total = 0, done = 0;
  S.stages.forEach((st, i) => { total += STAGES[i].tasks.length; done += st.tasks.filter(Boolean).length; });
  return total ? Math.round((done / total) * 100) : 0;
}

function calcFinal() {
  return Math.round(calcPractScore() * 0.5 + S.quizScore * 0.5);
}

function getPredikat(n) {
  if (n >= 90) return 'A — Sangat Baik';
  if (n >= 80) return 'B — Baik';
  if (n >= 70) return 'C+ — Cukup Baik';
  if (n >= 60) return 'C — Cukup';
  return 'D — Perlu Perbaikan';
}

function fmtDate(ts) {
  if (!ts) return '-';
  return new Date(ts).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

// Mark a task done
function completeTask(stageIdx, taskId) {
  const st = S.stages[stageIdx];
  const def = STAGES[stageIdx];
  const tIdx = def.tasks.findIndex(t => t.id === taskId);
  if (tIdx < 0) return;
  if (!st.tasks[tIdx]) {
    st.tasks[tIdx] = true;
    saveState();
    renderStageTasks();
    updateLabProgress();
    toast(`✅ Aktivitas selesai!`, 'success');
    // Check if all tasks done
    if (st.tasks.every(Boolean)) {
      st.completed = true;
      saveState();
      updateDashStages();
      toast(`🎉 Tahap ${stageIdx} selesai!`, 'success');
    }
  }
}

// ============================================================
// SCREEN NAVIGATION
// ============================================================
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(`screen-${id}`);
  if (el) el.classList.add('active');
  S.currentScreen = id;
}

// ============================================================
// LOGIN
// ============================================================
function initLogin() {
  const saved = localStorage.getItem('vlab2_student');
  if (saved) {
    try {
      S.student = JSON.parse(saved);
      enterApp();
      return;
    } catch {}
  }
  document.getElementById('form-login').addEventListener('submit', e => {
    e.preventDefault();
    doLogin();
  });
}

function doLogin() {
  const nama  = document.getElementById('f-nama').value.trim();
  const nis   = document.getElementById('f-nis').value.trim();
  const kelas = document.getElementById('f-kelas').value.trim();
  let ok = true;
  [['f-nama','e-nama', !nama || nama.length < 3, nama.length < 3 ? 'Min. 3 karakter' : 'Wajib diisi'],
   ['f-nis','e-nis', !nis || !/^\d{4,12}$/.test(nis), 'Masukkan 4–12 digit angka'],
   ['f-kelas','e-kelas', !kelas, 'Wajib diisi']
  ].forEach(([fid, eid, bad, msg]) => {
    document.getElementById(fid).classList.toggle('err', !!bad);
    document.getElementById(eid).textContent = bad ? msg : '';
    if (bad) ok = false;
  });
  if (!ok) return;
  setLoader(true);
  setTimeout(() => {
    S.student = { nama, nis, kelas, loginTime: Date.now() };
    localStorage.setItem('vlab2_student', JSON.stringify(S.student));
    setLoader(false);
    enterApp();
    toast(`Selamat datang, ${nama}! 🧪`, 'success');
  }, 700);
}

function enterApp() {
  loadState();
  updateDashInfo();
  updateDashStages();
  showScreen('dashboard');
}

// ============================================================
// DASHBOARD
// ============================================================
function updateDashInfo() {
  if (!S.student) return;
  document.getElementById('ds-name').textContent = S.student.nama;
  document.getElementById('ds-class').textContent = S.student.kelas;
  document.getElementById('ds-avatar').textContent = S.student.nama.charAt(0).toUpperCase();
  document.getElementById('hero-name').textContent = S.student.nama.split(' ')[0];
}

function updateDashStages() {
  STAGES.forEach((st, i) => {
    const el = document.getElementById(`dstage-${i}`);
    if (!el) return;
    el.classList.remove('done','current');
    if (S.stages[i].completed) el.classList.add('done');
    else if (S.currentStage === i) el.classList.add('current');
    const sep = el.nextElementSibling;
    if (sep && sep.classList.contains('dstage-sep')) {
      sep.classList.toggle('done', S.stages[i].completed);
    }
  });
  const done = S.stages.filter(s => s.completed).length;
  document.getElementById('dstat-done').textContent = `${done}/7`;
  document.getElementById('dstat-pct').textContent  = `${calcProgress()}%`;
  document.getElementById('dstat-score').textContent = calcPractScore();
  document.getElementById('dstat-quiz').textContent  = S.quizSubmitted ? S.quizScore : '-';
}

function initDashboard() {
  document.getElementById('btn-enter-lab').addEventListener('click', () => enterLab());
  document.getElementById('btn-logout-dash').addEventListener('click', () => openModal('modal-logout'));
  document.getElementById('dnc-lab').addEventListener('click', () => enterLab());
  document.getElementById('dnc-materi').addEventListener('click', () => { showScreen('materi'); });
  document.getElementById('dnc-inv').addEventListener('click', () => { renderInventaris(); showScreen('inventaris'); });
  document.getElementById('dnc-eval').addEventListener('click', () => { showScreen('evaluasi'); renderEvalIntro(); });
  document.getElementById('dnc-hasil').addEventListener('click', () => { renderHasil(); showScreen('hasil'); });
}

// ============================================================
// LAB ENTRY & STAGE SETUP
// ============================================================
function enterLab(stageIdx) {
  if (stageIdx !== undefined) S.currentStage = stageIdx;
  renderLabUI();
  showScreen('lab');
}

function renderLabUI() {
  const st = STAGES[S.currentStage];
  document.getElementById('lab-stage-label').textContent = st.title;
  document.getElementById('bench-instruction').textContent = st.instruction;
  document.getElementById('lab-student-mini').textContent = `👤 ${S.student ? S.student.nama.split(' ')[0] : ''}`;
  renderShelf();
  renderStageNav();
  renderStageTasks();
  placeBenchDefaults();
  updateLabProgress();
  clearSimOverlay();
  hideActionPanel();
  hideInfoDetail();
}

function updateLabProgress() {
  const p = calcProgress();
  document.getElementById('lpm-fill').style.width = `${p}%`;
  document.getElementById('lpm-label').textContent = `${p}%`;
}

// ============================================================
// SHELF
// ============================================================
function renderShelf() {
  const container = document.getElementById('shelf-items');
  container.innerHTML = '';
  TOOLS.forEach(tool => {
    const isOnBench = S.benchObjects.some(o => o.toolId === tool.id);
    const item = document.createElement('div');
    item.className = `shelf-item${isOnBench ? ' on-bench' : ''}`;
    item.dataset.toolId = tool.id;
    item.setAttribute('draggable', isOnBench ? 'false' : 'true');
    item.innerHTML = `
      <div class="si-svg">${getSVG(tool.svgKey, 32, 32)}</div>
      <div class="si-info">
        <span class="si-name">${tool.name}</span>
        <span class="si-cat">${{ peralatan:'Peralatan', bahan:'Bahan', produk:'Produk', keselamatan:'K3' }[tool.cat]}</span>
      </div>
      ${!isOnBench ? `<button class="si-add-btn" data-tool-id="${tool.id}" title="Tambah ke meja">+</button>` : ''}
    `;
    if (!isOnBench) {
      item.querySelector('.si-add-btn').addEventListener('click', e => {
        e.stopPropagation();
        addToolToBench(tool.id);
      });
      // Drag
      item.addEventListener('dragstart', e => {
        e.dataTransfer.setData('toolId', tool.id);
        item.classList.add('dragging-src');
      });
      item.addEventListener('dragend', () => item.classList.remove('dragging-src'));
      // Touch
      item.addEventListener('touchstart', e => handleShelfTouchStart(e, tool.id), { passive: true });
    }
    container.appendChild(item);
  });
}

function handleShelfTouchStart(e, toolId) {
  // Simple tap = add to bench
  addToolToBench(toolId);
}

// ============================================================
// BENCH OBJECTS
// ============================================================
let benchIdCounter = 0;

function addToolToBench(toolId) {
  if (S.benchObjects.some(o => o.toolId === toolId)) {
    toast('Alat ini sudah ada di meja.', 'warning');
    return;
  }
  const tool = TOOLS.find(t => t.id === toolId);
  if (!tool) return;
  const id = `bo_${++benchIdCounter}`;
  // Random position on bench surface
  const surface = document.getElementById('bench-surface');
  const sw = surface.offsetWidth || 600;
  const sh = surface.offsetHeight || 300;
  const x = 60 + Math.random() * (sw - 160);
  const y = 20 + Math.random() * (sh - 120);
  S.benchObjects.push({ id, toolId, x, y, selected: false });
  renderBenchObject({ id, toolId, x, y });
  renderShelf();
  // Auto-complete shelf-related tasks
  handleBenchAddTask(toolId);
  toast(`${tool.name} ditambahkan ke meja 🔬`, 'success');
}

function handleBenchAddTask(toolId) {
  const si = S.currentStage;
  const tasks = {
    1: [['oil-bottle','t1a']],
    2: [['graduated-cylinder','t2a'],['test-tube','t2b'],['funnel','t2c']],
    3: [['thermometer','t3a']],
    4: [['catalyst-bottle','t4a'],['erlenmeyer','t4a']],
    5: [['separator-funnel','t5a']],
  };
  const map = tasks[si] || [];
  map.forEach(([tid, taskId]) => { if (toolId === tid) completeTask(si, taskId); });
}

function renderBenchObject(obj) {
  const surface = document.getElementById('bench-surface');
  const tool = TOOLS.find(t => t.id === obj.toolId);
  if (!tool) return;

  const el = document.createElement('div');
  el.className = 'bench-obj';
  el.id = obj.id;
  el.style.left = `${obj.x}px`;
  el.style.top  = `${obj.y}px`;
  el.innerHTML  = `${getSVG(tool.svgKey, 48, 60)}<span class="bench-obj-label">${tool.name}</span>`;

  el.addEventListener('click', () => selectBenchObj(obj.id));
  enableBenchDrag(el, obj);
  surface.appendChild(el);
}

function enableBenchDrag(el, obj) {
  let dragging = false, ox, oy;
  el.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    dragging = true; ox = e.clientX - obj.x; oy = e.clientY - obj.y;
    el.style.zIndex = 20;
    e.preventDefault();
  });
  document.addEventListener('mousemove', e => {
    if (!dragging) return;
    obj.x = e.clientX - ox; obj.y = e.clientY - oy;
    el.style.left = `${obj.x}px`; el.style.top = `${obj.y}px`;
  });
  document.addEventListener('mouseup', () => { if (dragging) { dragging = false; el.style.zIndex = 5; } });
  // Touch
  el.addEventListener('touchstart', e => { const t = e.touches[0]; ox = t.clientX - obj.x; oy = t.clientY - obj.y; }, { passive: true });
  el.addEventListener('touchmove', e => {
    const t = e.touches[0];
    obj.x = t.clientX - ox; obj.y = t.clientY - oy;
    el.style.left = `${obj.x}px`; el.style.top = `${obj.y}px`;
    e.preventDefault();
  }, { passive: false });
}

function selectBenchObj(objId) {
  S.benchObjects.forEach(o => { o.selected = false; const el = document.getElementById(o.id); if (el) el.classList.remove('selected'); });
  const obj = S.benchObjects.find(o => o.id === objId);
  if (!obj) return;
  obj.selected = true;
  const el = document.getElementById(objId);
  if (el) { el.classList.add('selected'); el.classList.add('pulse'); setTimeout(() => el.classList.remove('pulse'), 600); }
  S.selectedObjId = objId;
  showInfoPanel(obj.toolId);
}

function showInfoPanel(toolId) {
  const tool = TOOLS.find(t => t.id === toolId);
  if (!tool) return;
  document.getElementById('ip-empty').classList.add('hidden');
  const detail = document.getElementById('ip-detail');
  detail.classList.remove('hidden');
  document.getElementById('ip-icon').innerHTML = getSVG(tool.svgKey, 56, 56);
  document.getElementById('ip-name').textContent = tool.name;
  document.getElementById('ip-cat').textContent = { peralatan:'Peralatan Lab', bahan:'Bahan Edukatif', produk:'Produk Simulasi', keselamatan:'APD / K3' }[tool.cat];
  document.getElementById('ip-desc').textContent = tool.desc;
  document.getElementById('ip-status').textContent = 'Di Meja ✓';
  const safetyEl = document.getElementById('ip-safety');
  if (tool.safety) {
    safetyEl.innerHTML = `⚠️ <strong>Keselamatan:</strong> ${tool.safety}`;
    safetyEl.classList.remove('hidden');
  } else {
    safetyEl.classList.add('hidden');
  }
  renderInfoActions(tool);
  // Complete read task
  handleInfoReadTask(toolId);
}

function handleInfoReadTask(toolId) {
  const si = S.currentStage;
  const tasks = {
    0: [['beaker','t0a'],['erlenmeyer','t0b'],['thermometer','t0a']],
    1: [['oil-bottle','t1d']],
    2: [['graduated-cylinder','t2d'],['test-tube','t2d'],['funnel','t2d'],['beaker','t2d'],['erlenmeyer','t2d'],['balance','t2d'],['hot-plate','t2d']],
    3: [['thermometer','t3c']],
    4: [['catalyst-bottle','t4c'],['erlenmeyer','t4b']],
    5: [['product-bottle','t5b'],['glycerol-bottle','t5c'],['separator-funnel','t5b']],
  };
  const map = tasks[si] || [];
  map.forEach(([tid, taskId]) => { if (toolId === tid) completeTask(si, taskId); });
}

function hideInfoDetail() {
  document.getElementById('ip-empty').classList.remove('hidden');
  document.getElementById('ip-detail').classList.add('hidden');
}

function renderInfoActions(tool) {
  const container = document.getElementById('ip-actions');
  container.innerHTML = '';
  if (tool.actions.includes('pour-sim')) {
    const btn = makeIPBtn('primary', '💧 Simulasi Tuang Minyak', () => startPourSim());
    container.appendChild(btn);
  }
  if (tool.actions.includes('start-thermo')) {
    const btn = makeIPBtn('primary', '🌡️ Mulai Pengamatan Suhu', () => startThermoSim());
    container.appendChild(btn);
  }
  if (tool.actions.includes('rxn-anim')) {
    const btn = makeIPBtn('primary', '⚗️ Mulai Animasi Reaksi', () => startReactionAnim());
    container.appendChild(btn);
  }
  if (tool.actions.includes('show-separation')) {
    const btn = makeIPBtn('primary', '🔽 Tampilkan Pemisahan', () => showSeparation());
    container.appendChild(btn);
  }
  const removeBtn = makeIPBtn('secondary', '↩ Kembalikan ke Rak', () => returnToShelf(S.selectedObjId));
  container.appendChild(removeBtn);
}

function makeIPBtn(type, label, onClick) {
  const btn = document.createElement('button');
  btn.className = `ip-btn ${type}`;
  btn.textContent = label;
  btn.addEventListener('click', onClick);
  return btn;
}

function returnToShelf(objId) {
  S.benchObjects = S.benchObjects.filter(o => o.id !== objId);
  const el = document.getElementById(objId);
  if (el) el.remove();
  S.selectedObjId = null;
  hideInfoDetail();
  renderShelf();
}

// Place default objects for each stage
function placeBenchDefaults() {
  // Clear bench
  document.querySelectorAll('.bench-obj').forEach(e => e.remove());
  S.benchObjects = [];
  const def = STAGES[S.currentStage].defaultBench || [];
  const surface = document.getElementById('bench-surface');
  const sw = surface.offsetWidth || 600;
  const sh = surface.offsetHeight || 280;
  const startX = Math.max(40, (sw - def.length * 100) / 2);
  def.forEach((toolId, i) => {
    const tool = TOOLS.find(t => t.id === toolId);
    if (!tool) return;
    const id = `bo_${++benchIdCounter}`;
    const x = startX + i * 110;
    const y = sh * 0.25;
    S.benchObjects.push({ id, toolId, x, y, selected: false });
    renderBenchObject({ id, toolId, x, y });
  });
  renderShelf();
}

// ============================================================
// STAGE TASKS PANEL
// ============================================================
function renderStageTasks() {
  const list = document.getElementById('stp-list');
  const si = S.currentStage;
  const st = S.stages[si];
  list.innerHTML = '';
  STAGES[si].tasks.forEach((task, ti) => {
    const done = st.tasks[ti];
    const item = document.createElement('div');
    item.className = `stp-task${done ? ' done' : ''}`;
    item.innerHTML = `<div class="stp-check">${done ? '✓' : ''}</div><span>${task.label}</span>`;
    item.addEventListener('click', () => {
      if (!done) completeTask(si, task.id);
    });
    list.appendChild(item);
  });
  const btn = document.getElementById('btn-next-stage');
  const allDone = st.tasks.every(Boolean);
  btn.disabled = !allDone;
  if (si === 6) btn.textContent = '📝 Ke Evaluasi →';
  else btn.textContent = `Lanjut ke Tahap ${si+1} →`;
}

// ============================================================
// STAGE NAV (bottom bar)
// ============================================================
function renderStageNav() {
  const nav = document.getElementById('stage-nav');
  nav.innerHTML = '';
  STAGES.forEach((s, i) => {
    const st = S.stages[i];
    const btn = document.createElement('button');
    let cls = 'sn-btn';
    if (i === S.currentStage) cls += ' active';
    else if (st.completed) cls += ' done';
    else if (!st.unlocked) cls += ' locked';
    btn.className = cls;
    btn.textContent = `${i}: ${s.label}`;
    if (st.unlocked || st.completed || i === S.currentStage) {
      btn.addEventListener('click', () => switchStage(i));
    } else {
      btn.title = 'Selesaikan tahap sebelumnya terlebih dahulu';
    }
    nav.appendChild(btn);
  });
}

function switchStage(idx) {
  if (!S.stages[idx].unlocked && !S.stages[idx].completed && idx !== 0) {
    toast('Selesaikan tahap sebelumnya terlebih dahulu.', 'warning');
    return;
  }
  S.currentStage = idx;
  saveState();
  renderLabUI();
}

// ============================================================
// NEXT STAGE BUTTON
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-next-stage').addEventListener('click', () => {
    const si = S.currentStage;
    if (si === 6) { showScreen('evaluasi'); renderEvalIntro(); return; }
    // Complete current, unlock next
    S.stages[si].completed = true;
    if (si + 1 < STAGES.length) {
      S.stages[si + 1].unlocked = true;
      S.currentStage = si + 1;
    }
    saveState();
    updateDashStages();
    renderLabUI();
    toast(`🎉 Lanjut ke Tahap ${S.currentStage}!`, 'success');
  });
});

// ============================================================
// SIMULATION: POUR (Menuang Minyak)
// ============================================================
function startPourSim() {
  const svg = document.getElementById('sim-svg');
  const si = S.currentStage;
  clearSimOverlay();
  // Ensure beaker on bench
  const hasBkr = S.benchObjects.some(o => o.toolId === 'beaker');
  if (!hasBkr) { toast('Tambahkan Gelas Beker ke meja terlebih dahulu!', 'warning'); return; }

  showActionPanel(`
    <div style="text-align:center;margin-bottom:10px;font-weight:700;color:white;">💧 Simulasi Menuang Minyak</div>
    <p style="color:rgba(255,255,255,.65);font-size:.8rem;margin-bottom:10px;">Simulasi konseptual pemindahan sampel minyak jelantah ke gelas beker. Hanya visual edukatif.</p>
    <button class="ip-btn primary" id="btn-do-pour">▶ Mulai Animasi</button>
  `);

  document.getElementById('btn-do-pour').addEventListener('click', () => {
    animatePour(svg);
    completeTask(si, 't1b');
    completeTask(si, 't1c');
  });
}

function animatePour(svg) {
  // Build animated SVG scene: bottle tilting, liquid stream, beaker filling
  svg.innerHTML = `
    <defs>
      <linearGradient id="oilGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#b45309"/>
        <stop offset="100%" stop-color="#78350f"/>
      </linearGradient>
      <linearGradient id="beakerLiqGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f59e0b" stop-opacity=".8"/>
        <stop offset="100%" stop-color="#b45309" stop-opacity=".9"/>
      </linearGradient>
      <clipPath id="beakerClip">
        <path d="M400 120 L380 240 Q380 260 430 260 Q480 260 480 240 L460 120 Z"/>
      </clipPath>
    </defs>
    <!-- Bottle (tilted) -->
    <g id="pour-bottle" transform="rotate(-40,250,100)">
      <rect x="220" y="60" width="30" height="80" rx="5" fill="url(#oilGrad)" stroke="#92400e" stroke-width="1.5"/>
      <rect x="225" y="52" width="20" height="12" rx="3" fill="#b45309"/>
      <rect x="228" y="45" width="14" height="10" rx="2" fill="#78350f"/>
    </g>
    <!-- Pour stream (animated) -->
    <path id="pour-stream" d="M252 90 Q320 150 420 170" stroke="#b45309" stroke-width="6" fill="none" stroke-linecap="round" opacity="0" class="pour-stream"/>
    <!-- Beaker -->
    <path d="M390 100 L375 240 Q375 262 430 262 Q485 262 485 240 L470 100 Z" fill="rgba(59,130,246,.12)" stroke="#3b82f6" stroke-width="2"/>
    <!-- Liquid in beaker (grows) -->
    <rect id="beaker-liquid" x="377" y="260" width="106" height="0" fill="url(#beakerLiqGrad)" clip-path="url(#beakerClip)"/>
    <!-- Beaker scale lines -->
    <line x1="378" y1="230" x2="390" y2="230" stroke="#3b82f6" stroke-width="1" opacity=".5"/>
    <line x1="378" y1="210" x2="390" y2="210" stroke="#3b82f6" stroke-width="1" opacity=".5"/>
    <line x1="378" y1="190" x2="390" y2="190" stroke="#3b82f6" stroke-width="1" opacity=".5"/>
    <!-- Beaker label -->
    <text x="430" y="280" text-anchor="middle" fill="#3b82f6" font-size="11" opacity=".7">Gelas Beker</text>
    <!-- Info bubbles -->
    <g id="info-bubbles" opacity="0">
      <rect x="490" y="140" width="140" height="90" rx="8" fill="rgba(10,20,38,.85)" stroke="rgba(16,185,129,.3)" stroke-width="1"/>
      <text x="500" y="162" fill="#10b981" font-size="11" font-weight="bold">🛢 Minyak Jelantah</text>
      <text x="500" y="180" fill="rgba(255,255,255,.7)" font-size="9.5">Warna: Coklat gelap</text>
      <text x="500" y="196" fill="rgba(255,255,255,.7)" font-size="9.5">FFA: Tinggi</text>
      <text x="500" y="212" fill="rgba(255,255,255,.7)" font-size="9.5">Bau: Tengik</text>
      <text x="500" y="228" fill="rgba(255,255,255,.65)" font-size="8.5">⚠️ Hanya simulasi visual</text>
    </g>
  `;
  // Animate stream appearing
  const stream = document.getElementById('pour-stream');
  const liquid = document.getElementById('beaker-liquid');
  const infoBubbles = document.getElementById('info-bubbles');
  setTimeout(() => { stream.setAttribute('opacity','1'); }, 200);
  // Fill liquid
  let h = 0;
  const fill = setInterval(() => {
    h = Math.min(h + 2, 90);
    liquid.setAttribute('y', 260 - h);
    liquid.setAttribute('height', h);
    if (h >= 90) {
      clearInterval(fill);
      stream.setAttribute('opacity','0');
      infoBubbles.setAttribute('opacity','1');
      S.pourComplete = true; saveState();
      toast('✅ Simulasi menuang selesai! Amati karakteristik minyak.', 'success');
      hideActionPanel();
    }
  }, 30);
}

function clearSimOverlay() {
  document.getElementById('sim-svg').innerHTML = '';
  if (S.thermoInterval) { clearInterval(S.thermoInterval); S.thermoInterval = null; }
  S.thermoRunning = false;
}

// ============================================================
// SIMULATION: THERMOMETER
// ============================================================
function startThermoSim() {
  const si = S.currentStage;
  clearSimOverlay();
  S.thermoValue = 25;
  S.thermoData = [25];
  renderThermoDisplay();
  showActionPanel(`
    <div style="font-weight:700;color:white;margin-bottom:8px;">🌡️ Pengamatan Suhu Virtual</div>
    <div class="thermo-display" id="thermo-display">
      <div class="thermo-num" id="thermo-num">25.0</div>
      <div class="thermo-unit">°C (Celsius)</div>
    </div>
    <div style="margin-top:10px;display:flex;gap:7px;flex-wrap:wrap">
      <button class="ip-btn primary" id="btn-thermo-start">▶ Mulai</button>
      <button class="ip-btn secondary" id="btn-thermo-pause">⏸ Jeda</button>
      <button class="ip-btn secondary" id="btn-thermo-reset">↺ Reset</button>
    </div>
    <div id="thermo-note" style="font-size:.72rem;color:rgba(255,255,255,.45);margin-top:8px;line-height:1.5;">Data simulasi konseptual. Bukan representasi pengukuran nyata.</div>
  `);
  document.getElementById('btn-thermo-start').addEventListener('click', () => runThermo(si));
  document.getElementById('btn-thermo-pause').addEventListener('click', pauseThermo);
  document.getElementById('btn-thermo-reset').addEventListener('click', resetThermo);
}

const THERMO_PROFILE = [25,27,30,34,39,45,52,58,63,67,70,72,74,75,74,73,72,71,70,70];

function runThermo(si) {
  if (S.thermoRunning) return;
  S.thermoRunning = true;
  let idx = S.thermoData.length - 1;
  completeTask(si, 't3b');
  S.thermoInterval = setInterval(() => {
    idx++;
    if (idx >= THERMO_PROFILE.length) {
      clearInterval(S.thermoInterval); S.thermoRunning = false;
      completeTask(si, 't3c');
      completeTask(si, 't3d');
      document.getElementById('thermo-note').textContent = '✅ Pengamatan selesai. Suhu mencapai puncak dan mulai stabil.';
      return;
    }
    S.thermoValue = THERMO_PROFILE[idx] + (Math.random() - 0.5) * 1.5;
    S.thermoData.push(S.thermoValue);
    const numEl = document.getElementById('thermo-num');
    if (numEl) numEl.textContent = S.thermoValue.toFixed(1);
    renderThermoChart();
  }, 400);
}

function pauseThermo() {
  clearInterval(S.thermoInterval); S.thermoRunning = false;
}

function resetThermo() {
  clearInterval(S.thermoInterval); S.thermoRunning = false;
  S.thermoValue = 25; S.thermoData = [25];
  const numEl = document.getElementById('thermo-num');
  if (numEl) numEl.textContent = '25.0';
  renderThermoChart();
}

function renderThermoDisplay() {
  const svg = document.getElementById('sim-svg');
  svg.innerHTML = `
    <defs>
      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#10b981" stop-opacity=".4"/>
        <stop offset="100%" stop-color="#10b981" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <!-- Thermometer body -->
    <rect x="30" y="20" width="40" height="130" rx="8" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.12)" stroke-width="1"/>
    <!-- Thermometer tube -->
    <rect x="47" y="30" width="6" height="85" rx="3" fill="rgba(255,255,255,.08)" stroke="#94a3b8" stroke-width="1"/>
    <!-- Mercury -->
    <rect id="thermo-mercury" x="48" y="90" width="4" height="25" rx="2" fill="#ef4444"/>
    <!-- Bulb -->
    <circle cx="50" cy="122" r="10" fill="#ef4444" stroke="rgba(255,255,255,.1)" stroke-width="1"/>
    <!-- Tick marks -->
    <line x1="53" y1="38" x2="58" y2="38" stroke="#94a3b8" stroke-width="1"/><text x="61" y="42" fill="rgba(255,255,255,.4)" font-size="8">80°</text>
    <line x1="53" y1="55" x2="58" y2="55" stroke="#94a3b8" stroke-width="1"/><text x="61" y="59" fill="rgba(255,255,255,.4)" font-size="8">60°</text>
    <line x1="53" y1="72" x2="58" y2="72" stroke="#94a3b8" stroke-width="1"/><text x="61" y="76" fill="rgba(255,255,255,.4)" font-size="8">40°</text>
    <line x1="53" y1="90" x2="58" y2="90" stroke="#94a3b8" stroke-width="1"/><text x="61" y="94" fill="rgba(255,255,255,.4)" font-size="8">20°</text>
    <!-- Label -->
    <text x="50" y="155" text-anchor="middle" fill="rgba(255,255,255,.5)" font-size="9">Termometer</text>
    <!-- Chart area -->
    <rect x="120" y="20" width="260" height="140" rx="6" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.07)" stroke-width="1"/>
    <text x="250" y="14" text-anchor="middle" fill="rgba(255,255,255,.4)" font-size="9">Suhu vs Waktu (simulasi)</text>
    <!-- Axis -->
    <line x1="135" y1="145" x2="370" y2="145" stroke="rgba(255,255,255,.12)" stroke-width="1"/>
    <line x1="135" y1="25" x2="135" y2="145" stroke="rgba(255,255,255,.12)" stroke-width="1"/>
    <text x="251" y="162" text-anchor="middle" fill="rgba(255,255,255,.25)" font-size="8">Waktu (pengamatan)</text>
    <text x="125" y="88" text-anchor="middle" fill="rgba(255,255,255,.25)" font-size="8" transform="rotate(-90,125,88)">Suhu °C</text>
    <!-- Y labels -->
    <text x="130" y="29" text-anchor="end" fill="rgba(255,255,255,.25)" font-size="7.5">80</text>
    <text x="130" y="68" text-anchor="end" fill="rgba(255,255,255,.25)" font-size="7.5">50</text>
    <text x="130" y="107" text-anchor="end" fill="rgba(255,255,255,.25)" font-size="7.5">25</text>
    <text x="130" y="145" text-anchor="end" fill="rgba(255,255,255,.25)" font-size="7.5">0</text>
    <!-- Dynamic chart line -->
    <polyline id="chart-line-poly" class="chart-line" points="135,145"/>
    <polygon id="chart-area-poly" class="chart-area" points="135,145 135,145"/>
  `;
  renderThermoChart();
}

function renderThermoChart() {
  const poly = document.getElementById('chart-line-poly');
  const area = document.getElementById('chart-area-poly');
  const mercury = document.getElementById('thermo-mercury');
  if (!poly) return;
  const data = S.thermoData;
  const W = 230, H = 118, x0 = 137, y0 = 145;
  const maxT = 80, minT = 0;
  const pts = data.map((v, i) => {
    const px = x0 + (i / (THERMO_PROFILE.length - 1)) * W;
    const py = y0 - ((v - minT) / (maxT - minT)) * H;
    return `${px.toFixed(1)},${py.toFixed(1)}`;
  });
  poly.setAttribute('points', pts.join(' '));
  const apts = [`${x0},${y0}`, ...pts, `${x0 + (data.length-1)/(THERMO_PROFILE.length-1)*W},${y0}`];
  area.setAttribute('points', apts.join(' '));
  // Update mercury height
  if (mercury) {
    const last = data[data.length - 1] || 25;
    const mercH = Math.min(70, Math.max(5, (last / 80) * 70));
    mercury.setAttribute('y', 115 - mercH);
    mercury.setAttribute('height', mercH);
  }
}

// ============================================================
// SIMULATION: REACTION ANIMATION
// ============================================================
function startReactionAnim() {
  const si = S.currentStage;
  clearSimOverlay();
  const svg = document.getElementById('sim-svg');
  svg.innerHTML = `
    <defs>
      <radialGradient id="glowGreen" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#10b981" stop-opacity=".8"/>
        <stop offset="100%" stop-color="#10b981" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <!-- Background -->
    <rect x="0" y="0" width="700" height="340" fill="rgba(10,18,34,.5)" rx="8"/>
    <!-- Title -->
    <text x="350" y="30" text-anchor="middle" fill="rgba(255,255,255,.7)" font-size="12" font-weight="bold">Animasi Konseptual — Reaksi Transesterifikasi</text>
    <!-- Trigliserida molecule -->
    <g id="mol-tg" class="rxn-mol" transform="translate(80,120)">
      <circle r="28" fill="rgba(59,130,246,.25)" stroke="#3b82f6" stroke-width="1.5"/>
      <text x="0" y="4" text-anchor="middle" fill="white" font-size="11" font-weight="bold">TG</text>
      <text x="0" y="52" text-anchor="middle" fill="#93c5fd" font-size="8.5">Trigliserida</text>
    </g>
    <!-- Plus sign -->
    <text x="142" y="130" fill="rgba(255,255,255,.4)" font-size="22" font-weight="bold">+</text>
    <!-- Alkohol molecule -->
    <g id="mol-alc" transform="translate(195,120)">
      <circle r="22" fill="rgba(139,92,246,.25)" stroke="#8b5cf6" stroke-width="1.5"/>
      <text x="0" y="4" text-anchor="middle" fill="white" font-size="10" font-weight="bold">3R</text>
      <text x="0" y="46" text-anchor="middle" fill="#c4b5fd" font-size="8.5">Alkohol</text>
    </g>
    <!-- Catalyst badge -->
    <g id="mol-cat" transform="translate(140,180)">
      <rect x="-28" y="-14" width="56" height="28" rx="8" fill="rgba(245,158,11,.2)" stroke="#f59e0b" stroke-width="1.2"/>
      <text x="0" y="4" text-anchor="middle" fill="#f59e0b" font-size="9" font-weight="bold">⚡ Katalis</text>
    </g>
    <!-- Reaction arrow (initially small) -->
    <g id="rxn-arrow-grp" transform="translate(270,120)" opacity=".3">
      <line x1="0" y1="0" x2="80" y2="0" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
      <polygon points="80,0 68,-7 68,7" fill="#f59e0b"/>
      <text x="40" y="-10" text-anchor="middle" fill="#f59e0b" font-size="9">reaksi</text>
    </g>
    <!-- Products (hidden initially) -->
    <g id="mol-bio" transform="translate(430,120)" opacity="0">
      <circle r="28" fill="rgba(16,185,129,.25)" stroke="#10b981" stroke-width="1.5"/>
      <text x="0" y="4" text-anchor="middle" fill="white" font-size="10" font-weight="bold">BD</text>
      <text x="0" y="52" text-anchor="middle" fill="#86efac" font-size="8.5">Biodiesel</text>
      <text x="0" y="64" text-anchor="middle" fill="#86efac" font-size="8">(3 mol)</text>
    </g>
    <text id="mol-plus2" x="470" y="130" fill="rgba(255,255,255,.4)" font-size="22" font-weight="bold" opacity="0">+</text>
    <g id="mol-gly" transform="translate(530,120)" opacity="0">
      <circle r="22" fill="rgba(100,116,139,.25)" stroke="#94a3b8" stroke-width="1.5"/>
      <text x="0" y="4" text-anchor="middle" fill="white" font-size="10" font-weight="bold">GL</text>
      <text x="0" y="46" text-anchor="middle" fill="#cbd5e1" font-size="8.5">Gliserol</text>
      <text x="0" y="58" text-anchor="middle" fill="#cbd5e1" font-size="8">(1 mol)</text>
    </g>
    <!-- Glow flash (hidden) -->
    <circle id="rxn-glow" cx="350" cy="120" r="0" fill="url(#glowGreen)" opacity="0"/>
    <!-- Note -->
    <text x="350" y="310" text-anchor="middle" fill="rgba(255,255,255,.25)" font-size="9">⚠️ Visualisasi konseptual edukatif. Bukan instruksi eksperimen kimia nyata.</text>
    <!-- Click targets -->
    <g id="mol-tg-hit" style="cursor:pointer" onclick="rxnMolClick('tg')">
      <circle cx="80" cy="120" r="32" fill="transparent"/>
    </g>
    <g id="mol-cat-hit" style="cursor:pointer" onclick="rxnMolClick('cat')">
      <rect x="112" y="166" width="56" height="28" rx="8" fill="transparent"/>
    </g>
    <g id="mol-bio-hit" style="cursor:pointer" onclick="rxnMolClick('bio')">
      <circle cx="430" cy="120" r="32" fill="transparent"/>
    </g>
    <g id="mol-gly-hit" style="cursor:pointer" onclick="rxnMolClick('gly')">
      <circle cx="530" cy="120" r="26" fill="transparent"/>
    </g>
  `;
  // Allow clicking via global
  window.rxnMolClick = rxnMolClick;
  completeTask(si, 't4a');

  showActionPanel(`
    <div style="font-weight:700;color:white;margin-bottom:8px;">⚗️ Animasi Reaksi Transesterifikasi</div>
    <p style="color:rgba(255,255,255,.6);font-size:.78rem;margin-bottom:10px;">Klik setiap molekul untuk mempelajarinya. Tekan Mulai untuk melihat animasi reaksi.</p>
    <button class="ip-btn primary" id="btn-rxn-go">▶ Mulai Animasi</button>
  `);
  document.getElementById('btn-rxn-go').addEventListener('click', () => {
    animateReaction(si);
  });
}

function rxnMolClick(type) {
  const info = {
    tg:  { title:'Trigliserida', text:'Komponen utama minyak jelantah — tiga rantai asam lemak terikat pada satu molekul gliserol. Reaktan utama dalam transesterifikasi.', task:'t4b' },
    cat: { title:'Katalis', text:'Mempercepat laju reaksi tanpa ikut terkonsumsi secara permanen. Menurunkan energi aktivasi sehingga reaksi lebih mudah berlangsung.', task:'t4c' },
    bio: { title:'Biodiesel (Alkil Ester)', text:'Produk utama: tiga molekul alkil ester asam lemak (biodiesel). Memiliki sifat pembakaran menyerupai solar.', task:'t4d' },
    gly: { title:'Gliserol', text:'Produk samping reaksi. Satu molekul gliserol terbentuk dari tiap trigliserida. Berguna untuk industri sabun dan kosmetik.', task:null },
  }[type];
  if (!info) return;
  toast(`📌 ${info.title}: ${info.text.substring(0,80)}…`, 'info');
  if (info.task) completeTask(S.currentStage, info.task);
}

function animateReaction(si) {
  if (S.reactionTriggered) { toast('Animasi sudah dijalankan.','info'); return; }
  S.reactionTriggered = true; saveState();
  const arrow = document.getElementById('rxn-arrow-grp');
  const glow  = document.getElementById('rxn-glow');
  const bio   = document.getElementById('mol-bio');
  const gly   = document.getElementById('mol-gly');
  const plus2 = document.getElementById('mol-plus2');
  // Phase 1: arrow brightens
  arrow.setAttribute('opacity','1');
  setTimeout(() => {
    glow.setAttribute('opacity','.6'); glow.setAttribute('r','60');
    setTimeout(() => { glow.setAttribute('r','0'); glow.setAttribute('opacity','0'); }, 400);
  }, 400);
  // Phase 2: products appear
  setTimeout(() => {
    bio.setAttribute('opacity','1'); plus2.setAttribute('opacity','1'); gly.setAttribute('opacity','1');
    completeTask(si,'t4d');
    hideActionPanel();
    toast('✅ Produk terbentuk! Klik Biodiesel dan Gliserol untuk info lebih lanjut.','success');
  }, 1000);
}

// ============================================================
// SIMULATION: SEPARATION VISUAL
// ============================================================
function showSeparation() {
  const si = S.currentStage;
  clearSimOverlay();
  const svg = document.getElementById('sim-svg');
  svg.innerHTML = `
    <defs>
      <clipPath id="sepClip">
        <path d="M270 60 L260 80 L255 240 Q255 268 310 270 Q365 268 365 240 L360 80 L350 60 Z"/>
      </clipPath>
    </defs>
    <!-- Background -->
    <rect x="0" y="0" width="700" height="340" fill="rgba(10,18,34,.5)" rx="8"/>
    <text x="350" y="28" text-anchor="middle" fill="rgba(255,255,255,.7)" font-size="12" font-weight="bold">Visualisasi Konseptual — Pemisahan Produk</text>
    <!-- Separatory funnel -->
    <path d="M270 60 L260 80 L255 240 Q255 268 310 270 Q365 268 365 240 L360 80 L350 60 Z"
          fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.2)" stroke-width="1.5"/>
    <!-- Biodiesel layer (top, green) -->
    <rect id="layer-bio" x="258" y="80" width="104" height="80" fill="rgba(16,185,129,.5)" clip-path="url(#sepClip)" style="cursor:pointer" onclick="layerClick('bio')"/>
    <!-- Gliserol layer (bottom, purple) -->
    <rect id="layer-gly" x="258" y="160" width="104" height="80" fill="rgba(139,92,246,.5)" clip-path="url(#sepClip)" style="cursor:pointer" onclick="layerClick('gly')"/>
    <!-- Stem + tap -->
    <rect x="306" y="270" width="8" height="30" rx="3" fill="#475569"/>
    <rect x="299" y="296" width="22" height="8" rx="3" fill="#334155" stroke="#475569" stroke-width="1"/>
    <!-- Layer labels -->
    <text x="310" y="122" text-anchor="middle" fill="white" font-size="11" font-weight="bold">BIODIESEL</text>
    <text x="310" y="136" text-anchor="middle" fill="rgba(255,255,255,.65)" font-size="8.5">~0.88 g/mL ↑ (lebih ringan)</text>
    <text x="310" y="202" text-anchor="middle" fill="white" font-size="11" font-weight="bold">GLISEROL</text>
    <text x="310" y="216" text-anchor="middle" fill="rgba(255,255,255,.65)" font-size="8.5">~1.26 g/mL ↓ (lebih berat)</text>
    <!-- Click hints -->
    <text x="310" y="152" text-anchor="middle" fill="rgba(16,185,129,.7)" font-size="8">👆 Klik untuk info</text>
    <text x="310" y="234" text-anchor="middle" fill="rgba(167,139,250,.7)" font-size="8">👆 Klik untuk info</text>
    <!-- Comparison table -->
    <rect x="420" y="60" width="230" height="200" rx="8" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.08)" stroke-width="1"/>
    <text x="535" y="82" text-anchor="middle" fill="rgba(255,255,255,.7)" font-size="10" font-weight="bold">Perbandingan Produk</text>
    <line x1="420" y1="90" x2="650" y2="90" stroke="rgba(255,255,255,.08)" stroke-width="1"/>
    <text x="430" y="108" fill="#10b981" font-size="9.5" font-weight="bold">Biodiesel</text>
    <text x="430" y="123" fill="rgba(255,255,255,.55)" font-size="8.5">Densitas: ~0.88 g/mL</text>
    <text x="430" y="137" fill="rgba(255,255,255,.55)" font-size="8.5">Warna: Kekuningan</text>
    <text x="430" y="151" fill="rgba(255,255,255,.55)" font-size="8.5">Fungsi: Bahan bakar</text>
    <line x1="420" y1="162" x2="650" y2="162" stroke="rgba(255,255,255,.06)" stroke-width="1"/>
    <text x="430" y="180" fill="#a78bfa" font-size="9.5" font-weight="bold">Gliserol</text>
    <text x="430" y="195" fill="rgba(255,255,255,.55)" font-size="8.5">Densitas: ~1.26 g/mL</text>
    <text x="430" y="209" fill="rgba(255,255,255,.55)" font-size="8.5">Warna: Keruh/coklat</text>
    <text x="430" y="223" fill="rgba(255,255,255,.55)" font-size="8.5">Fungsi: Bahan kosmetik</text>
    <text x="535" y="250" text-anchor="middle" fill="rgba(255,255,255,.2)" font-size="8">Visualisasi konseptual edukatif</text>
    <!-- Note -->
    <text x="350" y="310" text-anchor="middle" fill="rgba(255,255,255,.25)" font-size="9">⚠️ Pemisahan nyata dipengaruhi banyak faktor. Ini hanya ilustrasi konsep densitas.</text>
  `;
  window.layerClick = layerClick;
  S.separationViewed = true; saveState();
  completeTask(si, 't5a');
  completeTask(si, 't5d');
  hideActionPanel();
}

function layerClick(type) {
  const si = S.currentStage;
  if (type === 'bio') {
    toast('🌿 Biodiesel: Alkil ester, lapisan atas (~0.88 g/mL). Produk utama untuk bahan bakar.', 'info');
    completeTask(si, 't5b');
  } else {
    toast('💧 Gliserol: Lapisan bawah (~1.26 g/mL). Produk samping yang lebih berat & kental.', 'info');
    completeTask(si, 't5c');
  }
}

// ============================================================
// ACTION PANEL
// ============================================================
function showActionPanel(html) {
  const panel = document.getElementById('bench-action-panel');
  document.getElementById('bap-content').innerHTML = html;
  panel.classList.remove('hidden');
}

function hideActionPanel() {
  document.getElementById('bench-action-panel').classList.add('hidden');
}

// ============================================================
// DROP ZONES (bench drag-and-drop)
// ============================================================
function initDropZones() {
  document.querySelectorAll('.drop-zone').forEach(zone => {
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('over'));
    zone.addEventListener('drop', e => {
      e.preventDefault();
      zone.classList.remove('over');
      const toolId = e.dataTransfer.getData('toolId');
      if (toolId) addToolToBench(toolId);
    });
  });
}

// ============================================================
// INVENTARIS
// ============================================================
function renderInventaris(filter = 'all', search = '') {
  const grid = document.getElementById('inv-grid');
  if (!grid) return;
  grid.innerHTML = '';
  const items = TOOLS.filter(t => {
    const mf = filter === 'all' || t.cat === filter;
    const ms = !search || t.name.toLowerCase().includes(search) || t.fungsi.toLowerCase().includes(search);
    return mf && ms;
  });
  if (!items.length) {
    grid.innerHTML = '<p style="color:var(--gray-400);text-align:center;padding:40px;grid-column:1/-1;">Tidak ada item cocok.</p>';
    return;
  }
  const catMap = { peralatan:'cat-p Peralatan', keselamatan:'cat-k K3', bahan:'cat-b Bahan', produk:'cat-pr Produk' };
  items.forEach(tool => {
    const [cls, lbl] = catMap[tool.cat].split(' ');
    const card = document.createElement('div');
    card.className = 'inv-card';
    card.innerHTML = `
      <div class="ic-img">${getSVG(tool.svgKey, 60, 72)}</div>
      <div class="ic-body">
        <span class="ic-cat-badge ${cls}">${lbl}</span>
        <div class="ic-name">${tool.name}</div>
        <div class="ic-desc">${tool.fungsi.substring(0, 65)}…</div>
      </div>
    `;
    card.addEventListener('click', () => openInvModal(tool));
    grid.appendChild(card);
  });
}

function openInvModal(tool) {
  const catMap = { peralatan:'cat-p Peralatan Lab', keselamatan:'cat-k APD / K3', bahan:'cat-b Bahan Edukatif', produk:'cat-pr Produk Simulasi' };
  const [cls, lbl] = catMap[tool.cat].split(' ');
  document.getElementById('modal-inv-body').innerHTML = `
    <div class="inv-modal-header">
      <div class="imh-icon">${getSVG(tool.svgKey, 56, 64)}</div>
      <div>
        <div class="imh-name">${tool.name}</div>
        <div class="imh-cat"><span class="ic-cat-badge ${cls}">${lbl}</span></div>
      </div>
    </div>
    <div class="inv-modal-grid">
      <div class="img-item"><div class="img-label">Fungsi</div><div class="img-val">${tool.fungsi}</div></div>
      <div class="img-item"><div class="img-label">Deskripsi</div><div class="img-val">${tool.desc}</div></div>
    </div>
    ${tool.safety ? `<div class="inv-modal-safety"><strong>⚠️ Keselamatan:</strong> ${tool.safety}</div>` : ''}
  `;
  openModal('modal-inv-detail');
}

function initInventarisFilters() {
  document.getElementById('inv-search').addEventListener('input', function () {
    const f = document.querySelector('.if-btn.active')?.dataset.if || 'all';
    renderInventaris(f, this.value);
  });
  document.querySelectorAll('.if-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.if-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      renderInventaris(this.dataset.if, document.getElementById('inv-search').value);
    });
  });
}

// ============================================================
// K3 MODAL
// ============================================================
function initK3() {
  document.querySelectorAll('.apd-cb').forEach(cb => {
    cb.addEventListener('change', function () {
      const item = this.closest('.apd-item');
      if (this.checked) { item.classList.add('checked'); S.apdChecked.add(this.value); }
      else { item.classList.remove('checked'); S.apdChecked.delete(this.value); }
      updateAPDStatus();
    });
  });
  document.getElementById('btn-k3-toggle').addEventListener('click', () => openModal('modal-k3'));
}

function updateAPDStatus() {
  const n = S.apdChecked.size;
  const dot = document.getElementById('apd-dot');
  const txt = document.getElementById('apd-status-text');
  dot.className = `apd-dot ${n === 4 ? 'green' : 'red'}`;
  txt.textContent = n === 4 ? '✅ APD Lengkap! Siap beraktivitas.' : `APD Belum Lengkap (${n}/4)`;
  if (n >= 1) completeTask(S.currentStage, 't0c');
  if (n === 4) toast('🛡️ APD lengkap! Keselamatan terjaga.', 'success');
}

// ============================================================
// MATERI TABS
// ============================================================
function initMateriTabs() {
  document.querySelectorAll('.mt-tab').forEach(btn => {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.mt-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.mt-content').forEach(c => c.classList.remove('active'));
      this.classList.add('active');
      const tgt = document.getElementById(this.dataset.mt);
      if (tgt) tgt.classList.add('active');
    });
  });
}

// ============================================================
// EVALUASI
// ============================================================
function renderEvalIntro() {
  document.querySelectorAll('.eval-section').forEach(s => s.classList.remove('active'));
  document.getElementById('eval-intro').classList.add('active');
  if (S.quizSubmitted) {
    const el = document.getElementById('eval-prev-result');
    el.classList.remove('hidden');
    el.innerHTML = `<div style="background:var(--blue-light);border-radius:9px;padding:11px;font-size:.85rem;color:var(--blue);font-weight:600;margin-bottom:12px;">Nilai kuis terakhir: ${S.quizScore}/100</div>`;
  }
}

function initEvaluasi() {
  document.getElementById('btn-start-quiz').addEventListener('click', startQuiz);
  document.getElementById('btn-qprev').addEventListener('click', () => { if (S.quizCurrentQ > 0) { S.quizCurrentQ--; renderQuizQ(); } });
  document.getElementById('btn-qnext').addEventListener('click', () => { if (S.quizCurrentQ < QUIZ.length - 1) { S.quizCurrentQ++; renderQuizQ(); } });
  document.getElementById('btn-qsubmit').addEventListener('click', submitQuiz);
}

function startQuiz() {
  if (S.quizSubmitted) {
    // Retake
    S.quizAnswers = new Array(10).fill(null);
    S.quizSubmitted = false;
    S.quizScore = 0;
    S.quizCurrentQ = 0;
    saveState();
  }
  document.querySelectorAll('.eval-section').forEach(s => s.classList.remove('active'));
  document.getElementById('eval-quiz').classList.add('active');
  renderQuizQ();
  renderQuizBreadcrumbs();
}

function renderQuizQ() {
  const idx = S.quizCurrentQ;
  const q = QUIZ[idx];
  document.getElementById('qh-num').textContent = idx + 1;
  document.getElementById('qh-answered').textContent = `${S.quizAnswers.filter(a=>a!==null).length} dijawab`;
  document.getElementById('qh-fill').style.width = `${((S.quizAnswers.filter(a=>a!==null).length)/QUIZ.length)*100}%`;
  document.getElementById('quiz-card').innerHTML = `
    <div class="qq-num">Soal ${idx+1} dari ${QUIZ.length}</div>
    <div class="qq-text">${q.q}</div>
    <div class="qq-opts">
      ${q.opts.map((opt, oi) => {
        const sel = S.quizAnswers[idx] === oi;
        return `<div class="qq-opt${sel?' selected':''}${S.quizSubmitted?' disabled':''}" data-q="${idx}" data-opt="${oi}">
          <span class="opt-ltr">${'ABCD'[oi]}</span><span>${opt}</span>
        </div>`;
      }).join('')}
    </div>
  `;
  if (!S.quizSubmitted) {
    document.querySelectorAll('.qq-opt').forEach(el => {
      el.addEventListener('click', function () {
        S.quizAnswers[parseInt(this.dataset.q)] = parseInt(this.dataset.opt);
        saveState(); renderQuizQ(); renderQuizBreadcrumbs();
      });
    });
  }
  document.getElementById('btn-qprev').style.display = idx === 0 ? 'none' : '';
  document.getElementById('btn-qnext').style.display = idx === QUIZ.length - 1 ? 'none' : '';
  document.getElementById('btn-qsubmit').style.display = idx === QUIZ.length - 1 ? '' : 'none';
  renderQuizBreadcrumbs();
}

function renderQuizBreadcrumbs() {
  const bc = document.getElementById('qh-breadcrumbs');
  bc.innerHTML = '';
  QUIZ.forEach((_, i) => {
    const c = document.createElement('div');
    c.className = 'qh-crumb';
    if (i === S.quizCurrentQ) c.classList.add('current');
    else if (S.quizAnswers[i] !== null) c.classList.add('answered');
    c.textContent = i + 1;
    c.addEventListener('click', () => { S.quizCurrentQ = i; renderQuizQ(); });
    bc.appendChild(c);
  });
}

function submitQuiz() {
  const nAnswered = S.quizAnswers.filter(a => a !== null).length;
  if (nAnswered < QUIZ.length) { toast(`Masih ${QUIZ.length - nAnswered} soal belum dijawab.`, 'warning'); return; }
  if (S.quizSubmitted) { toast('Sudah dikumpulkan.', 'info'); return; }
  setLoader(true);
  setTimeout(() => {
    let corr = 0;
    QUIZ.forEach((q, i) => { if (S.quizAnswers[i] === q.ans) corr++; });
    S.quizScore = Math.round((corr / QUIZ.length) * 100);
    S.quizSubmitted = true;
    if (S.stages[6]) { S.stages[6].completed = true; S.stages[6].tasks = S.stages[6].tasks.map(() => true); }
    saveState(); updateDashStages(); setLoader(false);
    renderQuizResult(); toast(`Kuis selesai! Nilai: ${S.quizScore}/100 🎓`, S.quizScore>=70?'success':'warning');
  }, 800);
}

function renderQuizResult() {
  document.querySelectorAll('.eval-section').forEach(s => s.classList.remove('active'));
  const res = document.getElementById('eval-result');
  res.classList.add('active');
  const corr = QUIZ.filter((q, i) => S.quizAnswers[i] === q.ans).length;
  const pred = getPredikat(S.quizScore);
  res.innerHTML = `
    <div class="qr-header">
      <div class="qr-emoji">${S.quizScore>=90?'🏆':S.quizScore>=80?'🥇':S.quizScore>=70?'🥈':S.quizScore>=60?'🥉':'📚'}</div>
      <div class="qr-score">${S.quizScore}</div>
      <div class="qr-predikat">${pred}</div>
      <div class="qr-sub">${corr} dari ${QUIZ.length} soal benar</div>
    </div>
    <h3 style="font-size:1rem;font-weight:700;color:var(--navy);margin-bottom:12px;">📋 Review Jawaban</h3>
    ${QUIZ.map((q, i) => {
      const ua = S.quizAnswers[i]; const ok = ua === q.ans;
      return `<div class="review-item ${ok?'ok':'ng'}">
        <div class="ri-q">${i+1}. ${q.q}</div>
        <div class="ri-your ${ok?'ok':'ng'}">Jawabanmu: ${ua!==null?`${['A','B','C','D'][ua]}. ${q.opts[ua]}`:'—'} ${ok?'✅':'❌'}</div>
        ${!ok?`<div class="ri-ans">Benar: ${['A','B','C','D'][q.ans]}. ${q.opts[q.ans]}</div>`:''}
        <div class="ri-pem">💡 ${q.pem}</div>
      </div>`;
    }).join('')}
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
      <button class="btn-startlab" style="width:auto;padding:11px 24px;" onclick="renderHasilFromEval()">Lihat Laporan →</button>
      <button class="btn-outline" onclick="startQuiz()">Kerjakan Ulang</button>
    </div>
  `;
}

window.renderHasilFromEval = function() { renderHasil(); showScreen('hasil'); };

// ============================================================
// HASIL
// ============================================================
function renderHasil() {
  const c = document.getElementById('hasil-content');
  if (!c || !S.student) return;
  const done = S.stages.filter(s=>s.completed).length;
  const prac = calcPractScore(); const final = calcFinal();
  const pred = getPredikat(final);
  c.innerHTML = `
    <div class="hasil-wrap">
      <div class="hasil-banner">
        <div class="hb-trophy">${done===7?'🏆':'📋'}</div>
        <div class="hb-title">${done===7?'Congratulations! Virtual Lab Completed!':'Laporan Praktikum Sementara'}</div>
        <div class="hb-sub">${done===7?'Seluruh tahapan berhasil diselesaikan.':'Progress: '+calcProgress()+'% — '+done+'/7 tahap.'}</div>
      </div>
      <div class="hasil-id-card">
        <h3>Data Siswa</h3>
        <div class="hasil-info-grid">
          <div class="hig-item"><div class="hig-label">Nama</div><div class="hig-val">${S.student.nama}</div></div>
          <div class="hig-item"><div class="hig-label">NIS</div><div class="hig-val">${S.student.nis}</div></div>
          <div class="hig-item"><div class="hig-label">Kelas</div><div class="hig-val">${S.student.kelas}</div></div>
          <div class="hig-item"><div class="hig-label">Login</div><div class="hig-val">${fmtDate(S.student.loginTime)}</div></div>
          <div class="hig-item"><div class="hig-label">Status</div><div class="hig-val">${done===7?'✅ Selesai':'⏳ Berlangsung'}</div></div>
          <div class="hig-item"><div class="hig-label">Tahap Selesai</div><div class="hig-val">${done}/7</div></div>
        </div>
      </div>
      <div class="hasil-scores">
        <div class="hs-card"><div class="hs-label">Skor Praktikum</div><div class="hs-val">${prac}</div><small style="color:var(--gray-400);font-size:.7rem">Bobot 50%</small></div>
        <div class="hs-card"><div class="hs-label">Nilai Kuis</div><div class="hs-val">${S.quizScore}</div><small style="color:var(--gray-400);font-size:.7rem">Bobot 50%</small></div>
        <div class="hs-card final"><div class="hs-label">Nilai Akhir</div><div class="hs-val">${final}</div><div class="hs-pred">${pred}</div></div>
        <div class="hs-card"><div class="hs-label">Progress</div><div class="hs-val">${calcProgress()}%</div></div>
      </div>
      <div class="hasil-actions">
        <button class="btn-startlab" style="width:auto;padding:11px 24px;" onclick="window.print()">🖨️ Cetak Laporan</button>
        <button class="btn-outline" onclick="enterLab()">↩ Kembali ke Lab</button>
      </div>
      <p style="font-size:.75rem;color:var(--gray-400);text-align:center;margin-top:12px;">Tekan Ctrl+P atau tombol di atas untuk mencetak laporan.</p>
    </div>
  `;
}

// ============================================================
// MODAL SYSTEM
// ============================================================
function openModal(id) { const el = document.getElementById(id); if (el) el.classList.add('open'); }
function closeModal(id) { const el = document.getElementById(id); if (el) el.classList.remove('open'); }
window.openModal = openModal;
window.closeModal = closeModal;

function initModals() {
  document.querySelectorAll('.modal-x, [data-close]').forEach(el => {
    el.addEventListener('click', function () { closeModal(this.dataset.close || this.closest('.modal-overlay')?.id); });
  });
  document.querySelectorAll('.modal-overlay').forEach(ov => {
    ov.addEventListener('click', e => { if (e.target === ov) ov.classList.remove('open'); });
  });
  document.getElementById('bap-close').addEventListener('click', hideActionPanel);
  document.getElementById('btn-confirm-logout').addEventListener('click', () => {
    localStorage.removeItem('vlab2_student');
    location.reload();
  });
  document.getElementById('btn-reset-bench').addEventListener('click', () => openModal('modal-reset'));
  document.getElementById('btn-confirm-reset').addEventListener('click', () => {
    placeBenchDefaults(); clearSimOverlay(); hideActionPanel(); hideInfoDetail();
    closeModal('modal-reset'); toast('🗑️ Meja direset.', 'info');
  });
  document.getElementById('btn-hint').addEventListener('click', () => {
    document.getElementById('hint-body').innerHTML = `<p style="color:var(--gray-700);font-size:.9rem;line-height:1.7">${STAGES[S.currentStage].hint}</p>`;
    openModal('modal-hint');
  });
}

// ============================================================
// PAGE NAV (back buttons)
// ============================================================
function initBackButtons() {
  document.querySelectorAll('.btn-back[data-to]').forEach(btn => {
    btn.addEventListener('click', function () {
      const to = this.dataset.to;
      if (to === 'dashboard') { updateDashStages(); showScreen('dashboard'); }
    });
  });
}

// ============================================================
// WINDOW KEYBOARD SHORTCUTS
// ============================================================
function initKeyboard() {
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
      hideActionPanel();
    }
  });
}

// ============================================================
// BOOT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  initModals();
  initLogin();
  initDashboard();
  initMateriTabs();
  initInventarisFilters();
  initEvaluasi();
  initK3();
  initDropZones();
  initBackButtons();
  initKeyboard();

  // Expose globals for inline onclick in SVG
  window.layerClick = layerClick;
  window.rxnMolClick = rxnMolClick;
  window.startQuiz = startQuiz;
  window.renderHasil = renderHasil;
  window.enterLab = enterLab;
  window.showScreen = showScreen;
  window.renderInventaris = renderInventaris;
  window.renderEvalIntro = renderEvalIntro;

  // K3 task badge: "kenali simbol bahaya" on K3 open
  document.getElementById('btn-k3-toggle').addEventListener('click', () => {
    if (S.currentStage === 0) completeTask(0, 't0d');
  });
});
