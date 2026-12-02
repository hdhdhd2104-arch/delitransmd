import React, { useState, useMemo } from 'react';
import {
  Truck,
  Calculator,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Package,
  Clock,
  CheckCircle2,
  Send,
  X,
  Menu,
  Lock,
  Plus,
  Trash2,
  Sparkles,
  Navigation,
  FileText,
} from 'lucide-react';

interface Order {
  id: string;
  clientName: string;
  phone: string;
  fromCity: string;
  toCity: string;
  weightKg: number;
  cargoType: string;
  estimatedPriceMdl: number;
  status: 'Nouă' | 'În curs' | 'Livrată';
  createdAt: string;
}

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

const CITIES: { name: string; distFromChisinau: number; region: string }[] = [
  { name: 'Chișinău', distFromChisinau: 0, region: 'Centru' },
  { name: 'Bălți', distFromChisinau: 135, region: 'Nord' },
  { name: 'Cahul', distFromChisinau: 175, region: 'Sud' },
  { name: 'Comrat', distFromChisinau: 100, region: 'Sud' },
  { name: 'Ungheni', distFromChisinau: 110, region: 'Vest' },
  { name: 'Orhei', distFromChisinau: 50, region: 'Centru' },
  { name: 'Soroca', distFromChisinau: 160, region: 'Nord' },
  { name: 'Edineț', distFromChisinau: 210, region: 'Nord' },
  { name: 'Hîncești', distFromChisinau: 40, region: 'Centru' },
  { name: 'Edineț / Briceni', distFromChisinau: 235, region: 'Nord' },
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'DT-1042',
    clientName: 'Ion Cebanu',
    phone: '+373 69 112 233',
    fromCity: 'Chișinău',
    toCity: 'Bălți',
    weightKg: 450,
    cargoType: 'Paleți / Marfă generală',
    estimatedPriceMdl: 1580,
    status: 'În curs',
    createdAt: 'Azi, 14:20',
  },
  {
    id: 'DT-1041',
    clientName: 'Elena Rusu',
    phone: '+373 68 445 566',
    fromCity: 'Chișinău',
    toCity: 'Cahul',
    weightKg: 180,
    cargoType: 'Mobilă / Electrocasnice',
    estimatedPriceMdl: 1490,
    status: 'Livrată',
    createdAt: 'Ieri',
  },
];

export function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Calculator tarif
  const [fromCity, setFromCity] = useState('Chișinău');
  const [toCity, setToCity] = useState('Bălți');
  const [weightKg, setWeightKg] = useState<number>(250);
  const [cargoType, setCargoType] = useState('Marfă generală');
  const [expressDelivery, setExpressDelivery] = useState(false);

  // Formular comandă
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);

  // Hartă interactivă
  const [selectedCity, setSelectedCity] = useState(CITIES[1]);

  // Asistent AI
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'bot',
      text: 'Salut! Sunt asistentul DeliTrans Moldova. Te pot ajuta cu tarife în MDL, rute pe toată Moldova sau comenzi rapide. Ce marfă dorești să transporți?',
    },
  ]);

  // Admin Panel
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);

  const estimatedPriceMdl = useMemo(() => {
    const c1 = CITIES.find((c) => c.name === fromCity) || CITIES[0];
    const c2 = CITIES.find((c) => c.name === toCity) || CITIES[1];
    const approxKm = Math.max(25, Math.abs(c2.distFromChisinau - c1.distFromChisinau) + (c1.name !== 'Chișinău' && c2.name !== 'Chișinău' ? 90 : 0));

    const baseTariff = 350;
    const kmCost = approxKm * 6.5;
    const weightCost = Math.max(0, weightKg) * 1.4;
    const cargoMultiplier =
      cargoType === 'Fragil / Electronice'
        ? 1.2
        : cargoType === 'Mobilă / Electrocasnice'
          ? 1.15
          : 1;
    const expressAdd = expressDelivery ? 300 : 0;

    return Math.round((baseTariff + kmCost + weightCost) * cargoMultiplier + expressAdd);
  }, [fromCity, toCity, weightKg, cargoType, expressDelivery]);

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !phone.trim()) return;

    const newId = `DT-${Math.floor(1050 + Math.random() * 8900)}`;
    const newOrder: Order = {
      id: newId,
      clientName: clientName.trim(),
      phone: phone.trim(),
      fromCity,
      toCity,
      weightKg,
      cargoType,
      estimatedPriceMdl,
      status: 'Nouă',
      createdAt: 'Chiar acum',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setOrderSuccess(`Comanda #${newId} a fost înregistrată (${estimatedPriceMdl} MDL). Te vom contacta la ${phone.trim()}.`);
    setClientName('');
    setPhone('');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = { sender: 'user', text: trimmed };
    let reply =
      'Pentru o ofertă exactă, folosește calculatorul de pe pagină sau sună direct la +373 68 514 525.';

    const lower = trimmed.toLowerCase();
    if (lower.includes('pret') || lower.includes('preț') || lower.includes('tarif') || lower.includes('mdl') || lower.includes('lei')) {
      reply = `Tarifele pornesc de la 350 MDL bază + 6.5 MDL/km și 1.4 MDL/kg. De exemplu, ruta ${fromCity} → ${toCity} (${weightKg} kg) este estimată acum la ~${estimatedPriceMdl} MDL.`;
    } else if (lower.includes('balti') || lower.includes('bălți') || lower.includes('cahul') || lower.includes('nord') || lower.includes('sud')) {
      reply = 'Operăm curse regulate zilnic între Chișinău, Bălți, Cahul, Comrat, Ungheni, Orhei și Soroca, cu livrare rapidă în 24h.';
    } else if (lower.includes('contact') || lower.includes('telefon') || lower.includes('sun')) {
      reply = 'Ne poți apela direct la +373 68 514 525 (Luni–Sâmbătă, 08:00–20:00).';
    }

    setMessages((prev) => [...prev, userMsg, { sender: 'bot', text: reply }]);
    setChatInput('');
  };

  const handleUnlockAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPin === '2026' || adminPin === '1234') {
      setAdminUnlocked(true);
      setAdminPin('');
    }
  };

  const handleStatusChange = (id: string, status: Order['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const handleDeleteOrder = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5 font-bold text-lg tracking-tight">
            <span className="w-9 h-9 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </span>
            <span>
              Deli<span className="text-amber-400">Trans</span>{' '}
              <span className="text-xs font-normal text-slate-400">MD</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <a href="#calculator" className="hover:text-amber-400 transition">Calculator MDL</a>
            <a href="#harta" className="hover:text-amber-400 transition">Rute & Hartă</a>
            <a href="#contact" className="hover:text-amber-400 transition">Contacte</a>
            <button
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              Admin Panel
            </button>
          </nav>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800"
            aria-label="Meniu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-800 bg-slate-900 px-4 py-3 flex flex-col gap-3 text-sm">
            <a href="#calculator" onClick={() => setMobileMenuOpen(false)} className="py-1 text-slate-200">
              Calculator MDL
            </a>
            <a href="#harta" onClick={() => setMobileMenuOpen(false)} className="py-1 text-slate-200">
              Rute & Hartă
            </a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="py-1 text-slate-200">
              Contacte
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setAdminOpen(true);
              }}
              className="w-fit inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-amber-400 text-xs font-medium"
            >
              <Lock className="w-3.5 h-3.5" />
              Admin Panel
            </button>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16 grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium">
              <Navigation className="w-3.5 h-3.5" />
              Transport de marfă în toată Republica Moldova
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
              Livrări rapide și sigure cu <span className="text-amber-400">DeliTrans</span>
            </h1>
            <p className="text-slate-300 text-base leading-relaxed">
              Transportăm colete, paleți, mobilă și marfă comercială între Chișinău, Nord, Centru și Sud. Calculezi instant tariful în MDL și plasezi comanda în mai puțin de un minut.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#calculator"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition"
              >
                <Calculator className="w-4 h-4" />
                Calculează tariful
              </a>
              <a
                href="tel:+37368514525"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-slate-700 transition"
              >
                <Phone className="w-4 h-4 text-amber-400" />
                +373 68 514 525
              </a>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl">
            <img
              src="/delitrans-hero.jpg"
              alt="DeliTrans Moldova — Transport de marfă"
              className="w-full h-64 sm:h-80 object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <div className="p-4 grid grid-cols-3 gap-2 text-center border-t border-slate-800 bg-slate-900/95">
              <div>
                <div className="text-amber-400 font-bold text-base">24h</div>
                <div className="text-xs text-slate-400">Livrare națională</div>
              </div>
              <div>
                <div className="text-amber-400 font-bold text-base">MDL</div>
                <div className="text-xs text-slate-400">Tarif transparent</div>
              </div>
              <div>
                <div className="text-amber-400 font-bold text-base">100%</div>
                <div className="text-xs text-slate-400">Marfă asigurată</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Calculator Tarif MDL & Comandă */}
      <section id="calculator" className="max-w-6xl mx-auto w-full px-4 py-12">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <Calculator className="w-6 h-6 text-amber-400" />
            Calculator de tarif în MDL
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Selectează ruta, greutatea și tipul mărfii pentru o estimare rapidă.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Localitatea de plecare</label>
                <select
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                >
                  {CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.region})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Localitatea de destinație</label>
                <select
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                >
                  {CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.region})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Greutate estimată: <span className="text-amber-400 font-semibold">{weightKg} kg</span>
                </label>
                <input
                  type="range"
                  min={10}
                  max={2500}
                  step={10}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>10 kg</span>
                  <span>1000 kg</span>
                  <span>2500 kg</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Tipul mărfii</label>
                <select
                  value={cargoType}
                  onChange={(e) => setCargoType(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="Marfă generală">Marfă generală</option>
                  <option value="Mobilă / Electrocasnice">Mobilă / Electrocasnice (+15%)</option>
                  <option value="Fragil / Electronice">Fragil / Electronice (+20%)</option>
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm text-slate-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={expressDelivery}
                onChange={(e) => setExpressDelivery(e.target.checked)}
                className="w-4 h-4 rounded accent-amber-500"
              />
              <span>Livrare Express prioritară (+300 MDL)</span>
            </label>

            <form onSubmit={handleCreateOrder} className="pt-4 border-t border-slate-800 space-y-3">
              <div className="text-sm font-semibold text-white">Rezervă transportul la acest tarif estimat</div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Numele tău / Compania"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
                <input
                  type="tel"
                  required
                  placeholder="Telefon (ex: +373 68 ...)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition"
              >
                <Package className="w-4 h-4" />
                Trimite cererea de transport
              </button>

              {orderSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{orderSuccess}</span>
                </div>
              )}
            </form>
          </div>

          {/* Card Rezultat Tarif */}
          <div className="rounded-2xl bg-gradient-to-b from-slate-900 to-slate-900/70 border border-amber-500/30 p-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
                Estimare curentă
              </div>
              <div className="text-4xl font-extrabold text-white">
                {estimatedPriceMdl} <span className="text-lg font-semibold text-amber-400">MDL</span>
              </div>
              <div className="text-sm text-slate-300">
                Ruta: <strong className="text-white">{fromCity}</strong> → <strong className="text-white">{toCity}</strong>
              </div>
              <ul className="space-y-2 text-xs text-slate-400 pt-2 border-t border-slate-800">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                  Încărcare și descărcare organizată
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                  Confirmare rapidă telefonică
                </li>
                <li className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                  Documente de însoțire pentru persoane juridice și fizice
                </li>
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-slate-800 text-xs text-slate-400">
              Ai nevoie de o cursă specială? Sună la{' '}
              <a href="tel:+37368514525" className="text-amber-400 font-semibold hover:underline">
                +373 68 514 525
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Hartă Interactivă Rute Moldova */}
      <section id="harta" className="max-w-6xl mx-auto w-full px-4 py-12 border-t border-slate-800/80">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <MapPin className="w-6 h-6 text-amber-400" />
            Hartă interactivă — Acoperire Moldova
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Apasă pe un oraș pentru a vedea distanța orientativă față de Chișinău și zona de operare.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 rounded-2xl bg-slate-900 border border-slate-800 p-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {CITIES.map((city) => {
                const active = selectedCity.name === city.name;
                return (
                  <button
                    key={city.name}
                    onClick={() => setSelectedCity(city)}
                    className={`p-3 rounded-xl border text-left transition ${
                      active
                        ? 'bg-amber-500/15 border-amber-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-semibold text-sm flex items-center justify-between">
                      <span>{city.name}</span>
                      <MapPin className={`w-3.5 h-3.5 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {city.region} • ~{city.distFromChisinau} km
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-xs text-amber-400 font-semibold uppercase">Punct selectat</div>
              <h3 className="text-xl font-bold text-white mt-1">{selectedCity.name}</h3>
              <p className="text-sm text-slate-400 mt-1">Regiune: {selectedCity.region}</p>
              <p className="text-sm text-slate-300 mt-3">
                Distanță față de Chișinău: <strong className="text-amber-400">~{selectedCity.distFromChisinau} km</strong>
              </p>
              <p className="text-xs text-slate-400 mt-2">
                Curse regulate pentru colete, paleți și mutări parțiale sau complete.
              </p>
            </div>

            <button
              onClick={() => {
                setToCity(selectedCity.name);
                document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition"
            >
              Setează destinația în calculator
            </button>
          </div>
        </div>
      </section>

      {/* Contacte Directe & Footer */}
      <footer id="contact" className="mt-auto bg-slate-900 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-10 grid sm:grid-cols-3 gap-6 text-sm">
          <div>
            <div className="font-bold text-white text-base mb-2">DeliTrans Moldova</div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Servicii de transport marfă și logistică pe întreg teritoriul Republicii Moldova.
            </p>
          </div>

          <div>
            <div className="font-semibold text-white mb-2">Contact direct</div>
            <a
              href="tel:+37368514525"
              className="inline-flex items-center gap-2 text-amber-400 font-semibold hover:underline"
            >
              <Phone className="w-4 h-4" />
              +373 68 514 525
            </a>
            <p className="text-xs text-slate-400 mt-1">Chișinău, Republica Moldova</p>
          </div>

          <div>
            <div className="font-semibold text-white mb-2">Program & Administrare</div>
            <p className="text-xs text-slate-400">Luni – Sâmbătă: 08:00 – 20:00</p>
            <button
              onClick={() => setAdminOpen(true)}
              className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-amber-400"
            >
              <Lock className="w-3.5 h-3.5" />
              Deschide Admin Panel
            </button>
          </div>
        </div>
        <div className="border-t border-slate-800/80 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} DeliTrans Moldova. Toate drepturile rezervate.
        </div>
      </footer>

      {/* Asistent AI Floating Chat */}
      <div className="fixed bottom-5 right-5 z-50">
        {!chatOpen ? (
          <button
            onClick={() => setChatOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm shadow-xl transition"
          >
            <MessageSquare className="w-4 h-4" />
            Asistent AI
          </button>
        ) : (
          <div className="w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Asistent DeliTrans AI
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="text-slate-400 hover:text-white"
                aria-label="Închide chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 h-64 overflow-y-auto space-y-2.5 text-xs">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl max-w-[85%] leading-relaxed ${
                    m.sender === 'bot'
                      ? 'bg-slate-800 text-slate-200'
                      : 'bg-amber-500 text-slate-950 font-medium ml-auto'
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="p-2.5 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Întreabă despre tarife sau rute..."
                className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950"
                aria-label="Trimite"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Admin Panel Modal */}
      {adminOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 font-bold text-base">
                <Lock className="w-4 h-4 text-amber-400" />
                DeliTrans Admin Panel
              </div>
              <button
                onClick={() => setAdminOpen(false)}
                className="text-slate-400 hover:text-white"
                aria-label="Închide Admin Panel"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!adminUnlocked ? (
              <form onSubmit={handleUnlockAdmin} className="space-y-3">
                <p className="text-xs text-slate-400">
                  Introdu codul PIN de acces pentru administrarea comenzilor (implicit: <span className="text-slate-200 font-mono">2026</span>).
                </p>
                <input
                  type="password"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  placeholder="Cod PIN"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs"
                >
                  Autentificare
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Comenzi active ({orders.length})</span>
                  <button
                    onClick={() =>
                      setOrders((prev) => [
                        {
                          id: `DT-${Math.floor(1050 + Math.random() * 8900)}`,
                          clientName: 'Client rapid',
                          phone: '+373 68 514 525',
                          fromCity: 'Chișinău',
                          toCity: 'Orhei',
                          weightKg: 120,
                          cargoType: 'Marfă generală',
                          estimatedPriceMdl: 843,
                          status: 'Nouă',
                          createdAt: 'Acum',
                        },
                        ...prev,
                      ])
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adaugă comandă test
                  </button>
                </div>

                <div className="space-y-2.5">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="font-bold text-white">
                          #{order.id} • {order.clientName} ({order.phone})
                        </div>
                        <div className="text-slate-400">
                          {order.fromCity} → {order.toCity} | {order.weightKg} kg |{' '}
                          <span className="text-amber-400 font-semibold">{order.estimatedPriceMdl} MDL</span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {order.cargoType} • {order.createdAt}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value as Order['status'])}
                          className="rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
                        >
                          <option value="Nouă">Nouă</option>
                          <option value="În curs">În curs</option>
                          <option value="Livrată">Livrată</option>
                        </select>
                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                          aria-label="Șterge comanda"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
