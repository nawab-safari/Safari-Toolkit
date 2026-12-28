import { CATEGORIES, type CategoryDefinition, type CategoryId } from './categories';

export interface ToolRegistryEntry {
  name: string;
  slug: string;
  category: CategoryId;
  description: string;
  keywords: string[];
  icon: string;
  popular?: boolean;
}

/**
 * Central Tool Registry
 *
 * Add every new tool here. Navigation menus, client-side search,
 * category pages, popular tools, related tools, and the sitemap are all derived from it.
 */
export const TOOLS: ToolRegistryEntry[] = [
  {
    name: 'Image Compressor',
    slug: 'image-compress',
    category: 'images',
    description: 'Shrink JPG, PNG, and WebP image file sizes right in your browser.',
    keywords: ['compress image', 'reduce image size', 'shrink photo', 'optimize image', 'jpeg', 'webp'],
    icon: 'minimize',
    popular: true,
  },
  {
    name: 'Image Resizer',
    slug: 'image-resize',
    category: 'images',
    description: 'Change image width and height with optional aspect ratio lock.',
    keywords: ['resize image', 'change dimensions', 'scale photo', 'width height'],
    icon: 'maximize',
  },
  {
    name: 'Image Cropper',
    slug: 'image-crop',
    category: 'images',
    description: 'Crop photos to exact coordinates or square, 16:9, and 4:3 presets.',
    keywords: ['crop image', 'trim photo', 'cut image', 'aspect ratio crop'],
    icon: 'crop',
  },
  {
    name: 'Image Format Converter',
    slug: 'image-converter',
    category: 'images',
    description: 'Convert images between PNG, JPG, and WebP without uploading them.',
    keywords: ['convert image', 'png to jpg', 'jpg to webp', 'webp to png', 'image format'],
    icon: 'convert',
  },
  {
    name: 'PDF Merge',
    slug: 'pdf-merge',
    category: 'pdf',
    description: 'Combine multiple PDF files into one single document on your device.',
    keywords: ['merge pdf', 'combine pdf', 'join pdf', 'pdf combiner'],
    icon: 'files',
    popular: true,
  },
  {
    name: 'PDF Split',
    slug: 'pdf-split',
    category: 'pdf',
    description: 'Extract specific pages or ranges from a PDF into a new file.',
    keywords: ['split pdf', 'extract pages', 'cut pdf', 'pdf page extractor'],
    icon: 'scissors',
  },
  {
    name: 'Image to PDF',
    slug: 'image-to-pdf',
    category: 'pdf',
    description: 'Turn one or more JPG or PNG images into a clean PDF document.',
    keywords: ['image to pdf', 'jpg to pdf', 'png to pdf', 'photos to pdf'],
    icon: 'file-up',
  },
  {
    name: 'PDF to Image',
    slug: 'pdf-to-image',
    category: 'pdf',
    description: 'Convert PDF pages into PNG or JPG images with live progress.',
    keywords: ['pdf to image', 'pdf to png', 'pdf to jpg', 'render pdf'],
    icon: 'file-output',
  },
  {
    name: 'QR Generator',
    slug: 'qr-generator',
    category: 'qr',
    description: 'Create QR codes for links, plain text, WiFi networks, and WhatsApp messages.',
    keywords: ['qr code', 'qr maker', 'wifi qr', 'whatsapp qr', 'link qr', 'download qr'],
    icon: 'qr-code',
    popular: true,
  },
  {
    name: 'QR Scanner',
    slug: 'qr-scanner',
    category: 'qr',
    description: 'Scan QR codes using your camera or by uploading an image.',
    keywords: ['qr reader', 'scan qr', 'camera scanner', 'decode qr', 'qr image upload'],
    icon: 'scan',
  },
  {
    name: 'Barcode Generator',
    slug: 'barcode-generator',
    category: 'qr',
    description: 'Generate crisp CODE128, EAN-13, UPC, and CODE39 barcodes in PNG or SVG.',
    keywords: ['barcode maker', 'code128', 'ean13', 'upc', 'code39', 'download barcode'],
    icon: 'barcode',
  },
  {
    name: 'Word Counter',
    slug: 'word-counter',
    category: 'text',
    description: 'Count words, letters, sentences, paragraphs, and reading time as you type.',
    keywords: ['word count', 'character count', 'letter count', 'sentence counter', 'reading time', 'text analyzer'],
    icon: 'file-text',
    popular: true,
  },
  {
    name: 'Case Converter',
    slug: 'case-converter',
    category: 'text',
    description: 'Switch text between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, and more.',
    keywords: ['uppercase', 'lowercase', 'title case', 'sentence case', 'camel case', 'snake case', 'kebab case'],
    icon: 'type',
  },
  {
    name: 'Duplicate Line Remover',
    slug: 'duplicate-line-remover',
    category: 'text',
    description: 'Remove repeated lines from lists while optionally sorting or ignoring case.',
    keywords: ['remove duplicates', 'dedupe lines', 'unique lines', 'list cleaner', 'sort lines'],
    icon: 'list-filter',
  },
  {
    name: 'Text Compare',
    slug: 'text-compare',
    category: 'text',
    description: 'Compare two pieces of text line by line to spot additions and removals.',
    keywords: ['diff', 'compare text', 'text difference', 'line compare', 'find changes'],
    icon: 'diff',
  },
  {
    name: 'JSON Formatter',
    slug: 'json-formatter',
    category: 'developer',
    description: 'Validate, pretty-print, and minify JSON with clear error messages.',
    keywords: ['json prettify', 'json validator', 'json beautifier', 'json minify', 'format json'],
    icon: 'braces',
    popular: true,
  },
  {
    name: 'Base64 Encoder / Decoder',
    slug: 'base64',
    category: 'developer',
    description: 'Encode plain text to Base64 or decode Base64 back to readable text.',
    keywords: ['base64 encode', 'base64 decode', 'btoa', 'atob', 'utf8 base64'],
    icon: 'binary',
  },
  {
    name: 'JWT Decoder',
    slug: 'jwt-decoder',
    category: 'developer',
    description: 'Inspect JWT header, payload, and expiration date locally in your browser.',
    keywords: ['jwt', 'json web token', 'decode jwt', 'token inspector', 'jwt payload'],
    icon: 'key-round',
  },
  {
    name: 'Hash Generator',
    slug: 'hash-generator',
    category: 'security',
    description: 'Generate SHA-1, SHA-256, SHA-384, and SHA-512 hashes instantly.',
    keywords: ['sha256', 'sha512', 'sha1', 'sha384', 'checksum', 'digest', 'hash'],
    icon: 'hash',
  },
  {
    name: 'Password Generator',
    slug: 'password-generator',
    category: 'security',
    description: 'Create strong, random passwords with custom length and character options.',
    keywords: ['random password', 'strong password', 'password maker', 'secure password'],
    icon: 'shield',
    popular: true,
  },
  {
    name: 'PDF Compressor',
    slug: 'pdf-compressor',
    category: 'pdf',
    description: 'Re-save and strip metadata from PDFs locally to reduce file size.',
    keywords: ['compress pdf', 'shrink pdf', 'reduce pdf size', 'pdf optimizer'],
    icon: 'minimize',
  },
  {
    name: 'PDF to Word',
    slug: 'pdf-to-word',
    category: 'pdf',
    description: 'Extract text from PDF pages into an editable .doc file in your browser.',
    keywords: ['pdf to word', 'pdf to doc', 'extract pdf text', 'convert pdf to word'],
    icon: 'file-output',
  },
  {
    name: 'Word to PDF',
    slug: 'word-to-pdf',
    category: 'pdf',
    description: 'Turn plain text, notes, or .txt/.md documents into a clean downloadable PDF.',
    keywords: ['word to pdf', 'text to pdf', 'doc to pdf', 'create pdf'],
    icon: 'file-up',
  },
  {
    name: 'Background Remover',
    slug: 'background-remover',
    category: 'images',
    description: 'Remove solid-color image backgrounds with a tolerance slider and transparent PNG export.',
    keywords: ['remove background', 'transparent png', 'bg remover', 'cutout'],
    icon: 'sparkles',
  },
  {
    name: 'Image to Text (OCR)',
    slug: 'image-to-text',
    category: 'images',
    description: 'Extract printed text from photos and screenshots locally using Tesseract.js.',
    keywords: ['ocr', 'image to text', 'photo to text', 'extract text', 'tesseract'],
    icon: 'scan',
    popular: true,
  },
  {
    name: 'MP4 to MP3 Converter',
    slug: 'mp4-to-mp3',
    category: 'media',
    description: 'Extract audio from MP4/video files directly in your browser using Web Audio.',
    keywords: ['mp4 to mp3', 'extract audio', 'video to audio', 'mp4 audio'],
    icon: 'convert',
  },
  {
    name: 'Video Compressor',
    slug: 'video-compressor',
    category: 'media',
    description: 'Re-encode video at a lower bitrate and resolution inside your browser.',
    keywords: ['compress video', 'shrink video', 'reduce video size', 'video optimizer'],
    icon: 'minimize',
  },
  {
    name: 'Video to GIF Maker',
    slug: 'video-to-gif',
    category: 'media',
    description: 'Capture frames from a short video clip and save a contact sheet or frame PNGs.',
    keywords: ['video to gif', 'mp4 to gif', 'capture video frames', 'gif maker'],
    icon: 'image',
  },
  {
    name: 'Video Trimmer / Cutter',
    slug: 'video-trimmer',
    category: 'media',
    description: 'Trim a section of a video using start and end times right in your browser.',
    keywords: ['trim video', 'cut video', 'video cutter', 'clip video'],
    icon: 'scissors',
  },
  {
    name: 'Unit / Percentage / Age Calculator',
    slug: 'calculator',
    category: 'text',
    description: 'Quickly convert length, weight, and temperature, calculate percentages, or find exact age.',
    keywords: ['unit converter', 'percentage calculator', 'age calculator', 'everyday calculator'],
    icon: 'calculator',
    popular: true,
  },
  {
    name: 'Age Calculator',
    slug: 'age-calculator',
    category: 'calculators',
    description: 'Calculate exact age in years, months, and days from your date of birth.',
    keywords: ['age calculator', 'birthday calculator', 'exact age', 'how old am i'],
    icon: 'calculator',
  },
  {
    name: 'Percentage Calculator',
    slug: 'percentage-calculator',
    category: 'calculators',
    description: 'Find X% of Y, percentage change, or what percent one number is of another.',
    keywords: ['percentage calculator', 'percent of', 'percentage increase', 'percentage decrease'],
    icon: 'calculator',
  },
  {
    name: 'Loan EMI Calculator',
    slug: 'loan-emi-calculator',
    category: 'calculators',
    description: 'Estimate monthly loan EMI, total interest, and total repayment amount.',
    keywords: ['emi calculator', 'loan calculator', 'monthly installment', 'mortgage'],
    icon: 'calculator',
  },
  {
    name: 'GPA Calculator',
    slug: 'gpa-calculator',
    category: 'calculators',
    description: 'Calculate semester GPA from course credit hours and letter grades.',
    keywords: ['gpa calculator', 'semester gpa', 'cgpa', 'grade point average'],
    icon: 'calculator',
  },
  {
    name: 'Unit Converter',
    slug: 'unit-converter',
    category: 'calculators',
    description: 'Convert length, weight, temperature, and data storage units instantly.',
    keywords: ['unit converter', 'km to miles', 'kg to lb', 'celsius to fahrenheit'],
    icon: 'convert',
  },
  {
    name: 'Matric / Inter Percentage',
    slug: 'matric-inter-percentage',
    category: 'calculators',
    description: 'Calculate Matric or Intermediate (FSc/FA/ICS) percentage and grade from obtained marks.',
    keywords: ['matric percentage', 'inter percentage', 'fsc marks', 'pakistan board grade'],
    icon: 'calculator',
  },
  {
    name: 'Zakat Calculator',
    slug: 'zakat-calculator',
    category: 'calculators',
    description: 'Calculate 2.5% annual Zakat using configurable gold/silver nisab thresholds.',
    keywords: ['zakat calculator', 'nisab', 'gold nisab', 'silver nisab', 'islamic charity'],
    icon: 'calculator',
  },
  {
    name: 'Subnet / CIDR Calculator',
    slug: 'subnet-cidr-calculator',
    category: 'calculators',
    description: 'Calculate IPv4 network address, broadcast, subnet mask, and usable host range.',
    keywords: ['subnet calculator', 'cidr calculator', 'ipv4 mask', 'network range'],
    icon: 'code',
  },
  {
    name: 'What Is My IP',
    slug: 'what-is-my-ip',
    category: 'network',
    description: 'Check your public IP address using a privacy-friendly serverless lookup.',
    keywords: ['what is my ip', 'my ip address', 'public ip', 'ip checker'],
    icon: 'search',
  },
  {
    name: 'IP Lookup',
    slug: 'ip-lookup',
    category: 'network',
    description: 'Look up approximate location, ISP, and network details for any IP address.',
    keywords: ['ip lookup', 'ip geolocation', 'whois ip', 'ip info'],
    icon: 'search',
  },
  {
    name: 'DNS Lookup',
    slug: 'dns-lookup',
    category: 'network',
    description: 'Query A, AAAA, MX, TXT, CNAME, and NS DNS records for any domain.',
    keywords: ['dns lookup', 'mx records', 'txt records', 'nslookup', 'domain dns'],
    icon: 'search',
  },
  {
    name: 'Internet Speed Test',
    slug: 'speed-test',
    category: 'network',
    description: 'Measure your approximate download speed and latency directly in your browser.',
    keywords: ['speed test', 'internet speed', 'bandwidth test', 'ping test'],
    icon: 'sparkles',
  },
  {
    name: 'Passport Photo Maker',
    slug: 'passport-photo-maker',
    category: 'images',
    description: 'Create standard passport photos and a printable 4×6 sheet locally in your browser.',
    keywords: ['passport photo', 'id photo', 'visa photo', 'printable sheet'],
    icon: 'image',
  },
  {
    name: 'EXIF Viewer',
    slug: 'exif-viewer',
    category: 'images',
    description: 'Inspect camera, GPS, date, and exposure metadata hidden inside photos.',
    keywords: ['exif viewer', 'photo metadata', 'camera info', 'gps photo'],
    icon: 'search',
  },
  {
    name: 'EXIF Remover',
    slug: 'exif-remover',
    category: 'images',
    description: 'Strip GPS location and camera metadata from images by redrawing on Canvas.',
    keywords: ['remove exif', 'strip metadata', 'privacy photo', 'clean image'],
    icon: 'shield',
  },
  {
    name: 'Image Colour Picker',
    slug: 'image-color-picker',
    category: 'images',
    description: 'Click any pixel in an image to copy its HEX and RGB color codes.',
    keywords: ['color picker', 'colour picker', 'eyedropper', 'hex from image'],
    icon: 'sparkles',
  },
  {
    name: 'Favicon Generator',
    slug: 'favicon-generator',
    category: 'images',
    description: 'Generate 16×16, 32×32, 48×48, 180×180, and 512×512 PNG favicons from any image.',
    keywords: ['favicon generator', 'apple touch icon', 'site icon', 'png favicon'],
    icon: 'image',
  },
  {
    name: 'Rotate PDF Pages',
    slug: 'pdf-rotate',
    category: 'pdf',
    description: 'Rotate all pages in a PDF by 90°, 180°, or 270° right in your browser.',
    keywords: ['rotate pdf', 'turn pdf pages', 'fix sideways pdf'],
    icon: 'convert',
  },
  {
    name: 'Reorder & Delete PDF Pages',
    slug: 'pdf-reorder',
    category: 'pdf',
    description: 'Move pages up/down or delete unwanted pages and download the updated PDF.',
    keywords: ['reorder pdf', 'delete pdf pages', 'organize pdf'],
    icon: 'files',
  },
  {
    name: 'PDF Watermark & Page Numbers',
    slug: 'pdf-watermark',
    category: 'pdf',
    description: 'Add a custom text watermark and/or page numbers to every page of a PDF.',
    keywords: ['pdf watermark', 'page numbers pdf', 'stamp pdf'],
    icon: 'file-text',
  },
  {
    name: 'Regex Tester',
    slug: 'regex-tester',
    category: 'developer',
    description: 'Test regular expressions safely in a Web Worker with automatic timeout protection.',
    keywords: ['regex tester', 'regular expression', 'regexp match', 'web worker regex'],
    icon: 'code',
  },
  {
    name: 'UUID Generator',
    slug: 'uuid-generator',
    category: 'developer',
    description: 'Generate single or bulk RFC 4122 v4 UUIDs using crypto.randomUUID().',
    keywords: ['uuid generator', 'guid', 'random uuid', 'v4 uuid'],
    icon: 'key-round',
  },
  {
    name: 'URL Encoder / Decoder',
    slug: 'url-encoder',
    category: 'developer',
    description: 'Encode or decode URL components safely for query strings and links.',
    keywords: ['url encode', 'url decode', 'percent encoding', 'encodeURIComponent'],
    icon: 'binary',
  },
  {
    name: 'Unix Timestamp Converter',
    slug: 'unix-timestamp',
    category: 'developer',
    description: 'Convert Unix timestamps (seconds or ms) to human-readable UTC and local dates.',
    keywords: ['unix timestamp', 'epoch converter', 'timestamp to date'],
    icon: 'calculator',
  },
  {
    name: 'Cron Expression Explainer',
    slug: 'cron-explainer',
    category: 'developer',
    description: 'Translate cron schedules into plain English using cronstrue.',
    keywords: ['cron explainer', 'crontab', 'cron schedule', 'cron to english'],
    icon: 'code',
  },
  {
    name: 'SQL Formatter',
    slug: 'sql-formatter',
    category: 'developer',
    description: 'Pretty-print and indent SQL queries for PostgreSQL, MySQL, SQLite, and more.',
    keywords: ['sql formatter', 'sql beautifier', 'format sql', 'pretty sql'],
    icon: 'code',
  },
  {
    name: 'CSV ↔ JSON Converter',
    slug: 'csv-json-converter',
    category: 'developer',
    description: 'Convert between CSV spreadsheets and JSON arrays locally with PapaParse.',
    keywords: ['csv to json', 'json to csv', 'papaparse', 'convert csv'],
    icon: 'convert',
  },
  {
    name: 'YAML ↔ JSON Converter',
    slug: 'yaml-json-converter',
    category: 'developer',
    description: 'Convert between YAML config files and JSON using js-yaml in your browser.',
    keywords: ['yaml to json', 'json to yaml', 'js-yaml', 'convert yaml'],
    icon: 'convert',
  },
  {
    name: 'Markdown Previewer',
    slug: 'markdown-previewer',
    category: 'text',
    description: 'Write Markdown and preview safe, DOMPurify-sanitized HTML in real time.',
    keywords: ['markdown preview', 'md editor', 'marked', 'dompurify'],
    icon: 'file-text',
  },
  {
    name: 'CSS Gradient Generator',
    slug: 'css-gradient-generator',
    category: 'developer',
    description: 'Build linear and radial CSS gradients with live preview and one-click copy.',
    keywords: ['css gradient', 'gradient maker', 'linear gradient', 'radial gradient'],
    icon: 'sparkles',
  },
  {
    name: 'Screen Recorder',
    slug: 'screen-recorder',
    category: 'video-audio',
    description: 'Record your screen, window, or browser tab and download the video as WebM.',
    keywords: ['screen recorder', 'record screen', 'getDisplayMedia', 'capture'],
    icon: 'video',
  },
  {
    name: 'Voice Recorder',
    slug: 'voice-recorder',
    category: 'video-audio',
    description: 'Record audio from your microphone in the browser and download the recording.',
    keywords: ['voice recorder', 'audio recorder', 'microphone record', 'memo'],
    icon: 'music',
  },
  {
    name: 'Webcam Test',
    slug: 'webcam-test',
    category: 'video-audio',
    description: 'Check your camera preview, resolution, and frame size directly in the browser.',
    keywords: ['webcam test', 'camera test', 'video test', 'check camera'],
    icon: 'video',
  },
  {
    name: 'Microphone Test',
    slug: 'microphone-test',
    category: 'video-audio',
    description: 'Test your microphone with a live audio input level meter.',
    keywords: ['mic test', 'microphone test', 'audio meter', 'level meter'],
    icon: 'music',
  },
  {
    name: 'Keyboard Tester',
    slug: 'keyboard-tester',
    category: 'developer',
    description: 'Press any key to test keyboard responsiveness and inspect key codes.',
    keywords: ['keyboard test', 'key tester', 'keydown', 'broken key'],
    icon: 'code',
  },
  {
    name: 'Dead Pixel Test',
    slug: 'dead-pixel-test',
    category: 'images',
    description: 'Display fullscreen solid colours to spot dead or stuck pixels on your screen.',
    keywords: ['dead pixel', 'screen test', 'stuck pixel', 'monitor test'],
    icon: 'image',
  },
  {
    name: 'Text to Speech',
    slug: 'text-to-speech',
    category: 'text',
    description: 'Read any text aloud using your browser built-in SpeechSynthesis voices.',
    keywords: ['text to speech', 'tts', 'read aloud', 'speech synthesis'],
    icon: 'file-text',
  },
  {
    name: 'Stopwatch & Timer',
    slug: 'stopwatch-timer',
    category: 'calculators',
    description: 'Simple browser stopwatch with laps and a countdown timer.',
    keywords: ['stopwatch', 'timer', 'countdown', 'alarm'],
    icon: 'sparkles',
  },
  {
    name: 'Random Name Picker',
    slug: 'random-name-picker',
    category: 'text',
    description: 'Paste a list of names and pick a random winner with one click.',
    keywords: ['random name', 'name picker', 'winner picker', 'raffle'],
    icon: 'sparkles',
  },
  {
    name: 'Date Difference Calculator',
    slug: 'date-difference-calculator',
    category: 'calculators',
    description: 'Calculate exact years, months, days, and hours between two dates.',
    keywords: ['date difference', 'days between', 'date calculator', 'duration'],
    icon: 'sparkles',
  },
];

export function getToolBySlug(slug: string): ToolRegistryEntry | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(category: CategoryId): ToolRegistryEntry[] {
  return TOOLS.filter((tool) => tool.category === category);
}

export function getPopularTools(limit = 6): ToolRegistryEntry[] {
  const popular = TOOLS.filter((tool) => tool.popular);
  return (popular.length > 0 ? popular : TOOLS).slice(0, limit);
}

export function getActiveCategories(): Array<CategoryDefinition & { count: number }> {
  return CATEGORIES.map((category) => ({
    ...category,
    count: getToolsByCategory(category.id).length,
  })).filter((category) => category.count > 0);
}

export function getRelatedTools(slug: string, limit = 4): ToolRegistryEntry[] {
  const current = getToolBySlug(slug);
  if (!current) return TOOLS.slice(0, limit);

  const sameCategory = TOOLS.filter(
    (tool) => tool.slug !== slug && tool.category === current.category
  );
  const others = TOOLS.filter(
    (tool) => tool.slug !== slug && tool.category !== current.category
  );

  return [...sameCategory, ...others].slice(0, limit);
}

export function getToolHref(slug: string): string {
  return `/tools/${slug}`;
}

export function getCategoryHref(slug: string): string {
  return `/category/${slug}`;
}
