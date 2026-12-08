import katex from 'katex';

const stripDollar = (latex) => String(latex || '').trim().replace(/^\$+|\$+$/g, '');

/**
 * Render LaTeX menjadi HTML KaTeX.
 * throwOnError:false agar rumus yang belum sempurna tetap tampil (tidak memutus pengerjaan).
 */
export const renderLatex = (latex, displayMode = false) => {
  const src = stripDollar(latex);
  if (!src) return '';
  return katex.renderToString(src, { throwOnError: false, displayMode, output: 'html' });
};

const escapeAttr = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Simpan rumus sebagai span terproteksi (contenteditable=false) berisi hasil KaTeX.
 * data-latex menyimpan sumber LaTeX sehingga rumus tidak rusak saat naskah diedit ulang.
 */
export const latexSpanHtml = (latex, displayMode = false) => {
  const src = stripDollar(latex);
  if (!src) return '';
  return `<span class="cbt-math" data-latex="${escapeAttr(src)}" data-display="${displayMode ? '1' : '0'}" contenteditable="false">${renderLatex(
    src,
    displayMode
  )}</span>`;
};

const DELIM_RE = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^$\n]+?)\$/;

const splitMath = (text) => {
  const parts = [];
  let rest = text;
  while (rest) {
    const m = DELIM_RE.exec(rest);
    if (!m) {
      parts.push({ text: rest });
      break;
    }
    if (m.index > 0) parts.push({ text: rest.slice(0, m.index) });
    const display = m[1] !== undefined || m[2] !== undefined;
    parts.push({ latex: m[1] ?? m[2] ?? m[3] ?? m[4], display });
    rest = rest.slice(m.index + m[0].length);
  }
  return parts;
};

/**
 * Siapkan HTML soal untuk ditampilkan: render ulang span rumus yang tersimpan
 * dan ubah penulisan $...$, $$...$$, \(...\), \[...\] menjadi KaTeX.
 */
export const renderMathInHtml = (html) => {
  const src = String(html || '');
  if (!src) return '';
  if (typeof window === 'undefined' || typeof window.DOMParser === 'undefined') return src;

  const doc = new window.DOMParser().parseFromString(`<div id="cbt-math-root">${src}</div>`, 'text/html');
  const root = doc.getElementById('cbt-math-root');
  if (!root) return src;

  // 1. Render ulang rumus yang sudah disimpan sebagai span terproteksi
  root.querySelectorAll('[data-latex]').forEach((el) => {
    const out = renderLatex(el.getAttribute('data-latex'), el.getAttribute('data-display') === '1');
    if (out) el.innerHTML = out;
  });

  // 2. Ubah penulisan LaTeX di teks biasa menjadi KaTeX
  const walker = doc.createTreeWalker(root, 4 /* SHOW_TEXT */);
  const targets = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const value = node.nodeValue || '';
    if (!/\$|\\\(|\\\[/.test(value)) continue;
    if (node.parentElement?.closest('.katex, [data-latex]')) continue;
    targets.push(node);
  }

  targets.forEach((node) => {
    const parts = splitMath(node.nodeValue);
    if (!parts.some((p) => p.latex)) return;
    const frag = doc.createDocumentFragment();
    parts.forEach((p) => {
      if (p.latex) {
        const holder = doc.createElement('span');
        holder.className = 'cbt-math';
        holder.innerHTML = renderLatex(p.latex, p.display);
        frag.appendChild(holder);
      } else {
        frag.appendChild(doc.createTextNode(p.text));
      }
    });
    node.parentNode?.replaceChild(frag, node);
  });

  return root.innerHTML;
};

/** Kelompok template rumus untuk palet editor soal. */
export const MATH_GROUPS = [
  {
    label: 'Dasar',
    items: [
      { label: 'Pecahan', latex: '\\frac{a}{b}' },
      { label: 'Pecahan besar', latex: '\\dfrac{a}{b}' },
      { label: 'Pangkat', latex: 'x^{2}' },
      { label: 'Indeks', latex: 'x_{1}' },
      { label: 'Akar', latex: '\\sqrt{x}' },
      { label: 'Akar pangkat n', latex: '\\sqrt[n]{x}' },
      { label: 'Kurung', latex: '\\left( \\frac{a}{b} \\right)' },
      { label: 'Nilai mutlak', latex: '\\left| x \\right|' },
      { label: 'Kali', latex: 'a \\times b' },
      { label: 'Bagi', latex: 'a \\div b' },
      { label: 'Plus-minus', latex: 'a \\pm b' },
      { label: 'Persen', latex: '25\\%' },
    ],
  },
  {
    label: 'Aljabar',
    items: [
      { label: 'Persamaan kuadrat', latex: 'ax^{2} + bx + c = 0' },
      { label: 'Rumus abc', latex: 'x = \\frac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}' },
      { label: 'Kuadrat jumlah', latex: '(a + b)^{2} = a^{2} + 2ab + b^{2}' },
      { label: 'Perbandingan', latex: '\\frac{a}{b} = \\frac{c}{d}' },
      { label: 'Sistem (kurung kurawal)', latex: '\\begin{cases} a_{1}x + b_{1}y = c_{1} \\\\ a_{2}x + b_{2}y = c_{2} \\end{cases}' },
      { label: 'Fungsi', latex: 'f(x) = ax + b' },
      { label: 'Logaritma', latex: '{}^{a}\\log b = c' },
      { label: 'ln', latex: '\\ln x' },
      { label: 'Eksponen', latex: 'e^{x}' },
      { label: 'Pertidaksamaan', latex: 'x \\leq 5' },
    ],
  },
  {
    label: 'Trigonometri',
    items: [
      { label: 'sin', latex: '\\sin x' },
      { label: 'cos', latex: '\\cos x' },
      { label: 'tan', latex: '\\tan x' },
      { label: 'Identitas', latex: '\\sin^{2}x + \\cos^{2}x = 1' },
      { label: 'Sudut 30°', latex: '30^{\\circ}' },
      { label: 'Pi', latex: '\\pi' },
      { label: 'Teta', latex: '\\theta' },
      { label: 'Arcsin', latex: '\\arcsin x' },
      { label: 'Aturan cosinus', latex: 'a^{2} = b^{2} + c^{2} - 2bc \\cos A' },
    ],
  },
  {
    label: 'Limit & Turunan',
    items: [
      { label: 'Limit', latex: '\\lim_{x \\to 0} f(x)' },
      { label: 'Limit tak hingga', latex: '\\lim_{x \\to \\infty} \\frac{1}{x} = 0' },
      { label: 'Turunan', latex: '\\frac{dy}{dx}' },
      { label: 'f aksen', latex: "f'(x)" },
      { label: 'Turunan parsial', latex: '\\frac{\\partial f}{\\partial x}' },
      { label: 'Laju perubahan', latex: '\\frac{\\Delta y}{\\Delta x}' },
    ],
  },
  {
    label: 'Integral & Deret',
    items: [
      { label: 'Integral', latex: '\\int f(x)\\,dx' },
      { label: 'Integral tentu', latex: '\\int_{a}^{b} f(x)\\,dx' },
      { label: 'Sigma', latex: '\\sum_{i=1}^{n} a_{i}' },
      { label: 'Deret tak hingga', latex: '\\sum_{n=1}^{\\infty} \\frac{1}{n^{2}}' },
      { label: 'Produk', latex: '\\prod_{i=1}^{n} x_{i}' },
      { label: 'Kombinasi', latex: '\\binom{n}{k}' },
      { label: 'Faktorial', latex: 'n!' },
    ],
  },
  {
    label: 'Matriks',
    items: [
      { label: 'Matriks 2x2', latex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}' },
      { label: 'Determinan', latex: '\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix}' },
      { label: 'Matriks 3x3', latex: '\\begin{pmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{pmatrix}' },
      { label: 'Vektor', latex: '\\vec{a}' },
      { label: 'Garis AB', latex: '\\overline{AB}' },
      { label: 'Transpose', latex: 'A^{T}' },
    ],
  },
  {
    label: 'Himpunan & Logika',
    items: [
      { label: 'Gabungan', latex: 'A \\cup B' },
      { label: 'Irisan', latex: 'A \\cap B' },
      { label: 'Subset', latex: 'A \\subset B' },
      { label: 'Anggota', latex: 'x \\in A' },
      { label: 'Bukan anggota', latex: 'x \\notin A' },
      { label: 'Himpunan kosong', latex: '\\emptyset' },
      { label: 'Untuk semua', latex: '\\forall x' },
      { label: 'Terdapat', latex: '\\exists x' },
      { label: 'Implikasi', latex: 'p \\Rightarrow q' },
      { label: 'Biimplikasi', latex: 'p \\Leftrightarrow q' },
      { label: 'Jadi', latex: '\\therefore' },
      { label: 'Karena', latex: '\\because' },
    ],
  },
  {
    label: 'Geometri',
    items: [
      { label: 'Sudut ABC', latex: '\\angle ABC' },
      { label: 'Segitiga', latex: '\\triangle ABC' },
      { label: 'Siku-siku 90°', latex: '90^{\\circ}' },
      { label: 'Luas lingkaran', latex: '\\pi r^{2}' },
      { label: 'Luas segitiga', latex: '\\frac{1}{2} \\times a \\times t' },
      { label: 'Tegak lurus', latex: 'a \\perp b' },
      { label: 'Sejajar', latex: 'a \\parallel b' },
      { label: 'Sudut', latex: '\\alpha + \\beta = 180^{\\circ}' },
    ],
  },
  {
    label: 'Fisika & Kimia',
    items: [
      { label: 'Kecepatan', latex: 'v = \\frac{s}{t}' },
      { label: 'Hukum Newton', latex: 'F = m \\cdot a' },
      { label: 'Energi', latex: 'E = mc^{2}' },
      { label: 'Gaya vektor', latex: '\\vec{F}' },
      { label: 'Reaksi kimia', latex: '2H_{2} + O_{2} \\rightarrow 2H_{2}O' },
      { label: 'Reaksi kesetimbangan', latex: 'N_{2} + 3H_{2} \\rightleftharpoons 2NH_{3}' },
      { label: 'Karbon dioksida', latex: 'CO_{2}' },
      { label: 'Perubahan entalpi', latex: '\\Delta H' },
      { label: 'Ohm', latex: '\\Omega' },
      { label: 'Massa jenis', latex: '\\rho = \\frac{m}{V}' },
    ],
  },
];

export const LATEX_EXAMPLES = [
  { label: 'Pecahan', latex: '\\frac{a}{b}' },
  { label: 'Pangkat', latex: 'x^{2} + y^{2}' },
  { label: 'Akar', latex: '\\sqrt{x + 1}' },
  { label: 'Limit', latex: '\\lim_{x \\to 0} \\frac{\\sin x}{x}' },
  { label: 'Integral', latex: '\\int_{0}^{1} x^{2}\\,dx' },
  { label: 'Matriks', latex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}' },
  { label: 'Kimia', latex: '2H_{2} + O_{2} \\rightarrow 2H_{2}O' },
];