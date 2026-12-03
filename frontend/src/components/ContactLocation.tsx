import { motion } from 'motion/react';
import { MapPin, Phone, Mail, ExternalLink, Clock } from 'lucide-react';
import {
  fadeScaleItem,
  fadeUpItem,
  staggerContainer,
  VIEWPORT_CONFIG,
} from '../utils/landingMotion';

const MAPS_QUERY =
  'Jl. Mualim Aminudin Gg. Al-Mukhlisin RT 06 RW 11, Cibubur, Kec. Ciracas, Jakarta Timur';
const MAPS_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(
  MAPS_QUERY,
)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
const MAPS_LINK_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  MAPS_QUERY,
)}`;

const leftContainer = staggerContainer(0.08, 0.04);
const listContainer = staggerContainer(0.08, 0.12);
const itemVariant = fadeUpItem(14, 0.55);
const mapVariant = fadeScaleItem(0.65);

export default function ContactLocation() {
  return (
    <section id="kontak" className="scroll-mt-16 bg-slate-50/50 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Staggered Address & Contact Details */}
          <motion.div
            variants={leftContainer}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
            className="lg:col-span-5 space-y-5"
          >
            <div className="space-y-2">
              <motion.span
                variants={itemVariant}
                className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-700"
              >
                Lokasi &amp; Kontak
              </motion.span>
              <motion.h2
                variants={itemVariant}
                className="font-['Poppins',sans-serif] text-xl sm:text-2xl lg:text-3xl font-semibold text-slate-800 leading-tight tracking-tight"
              >
                Sekretariat LAZNAS Amaliah
              </motion.h2>
              <motion.p variants={itemVariant} className="text-sm text-slate-600 leading-relaxed">
                Kunjungi kantor sekretariat kami atau hubungi tim layanan donatur untuk konsultasi
                program dan konfirmasi amanah.
              </motion.p>
            </div>

            <motion.div
              variants={listContainer}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_CONFIG}
              className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-200/80"
            >
              <motion.div variants={itemVariant} className="p-4 sm:p-5 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                  <MapPin className="w-4.5 h-4.5" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-800">Alamat Sekretariat</div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Jl. Mualim Aminudin Gg. Al-Mukhlisin RT 06 RW 11, Cibubur, Kec. Ciracas,
                    Jakarta Timur
                  </p>
                </div>
              </motion.div>

              <motion.div variants={itemVariant} className="p-4 sm:p-5 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                  <Phone className="w-4.5 h-4.5" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-800">Telepon / WhatsApp</div>
                  <a
                    href="tel:08817445664"
                    className="text-xs sm:text-sm text-emerald-700 font-medium hover:underline"
                  >
                    0881 7445 664
                  </a>
                </div>
              </motion.div>

              <motion.div variants={itemVariant} className="p-4 sm:p-5 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                  <Mail className="w-4.5 h-4.5" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-800">Email Resmi</div>
                  <a
                    href="mailto:laznas@amaliah.my.id"
                    className="text-xs sm:text-sm text-emerald-700 font-medium hover:underline block"
                  >
                    laznas@amaliah.my.id
                  </a>
                </div>
              </motion.div>

              <motion.div variants={itemVariant} className="p-4 sm:p-5 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                  <Clock className="w-4.5 h-4.5" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-800">Jam Layanan</div>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Senin – Jumat, 08.00 – 16.00 WIB
                  </p>
                </div>
              </motion.div>
            </motion.div>

            <motion.div variants={itemVariant}>
              <a
                href={MAPS_LINK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>Buka di Google Maps</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </motion.div>
          </motion.div>

          {/* Right: Embedded Google Maps */}
          <motion.div
            variants={mapVariant}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_CONFIG}
            className="lg:col-span-7"
          >
            <div className="rounded-2xl overflow-hidden border border-slate-200/90 bg-white aspect-[16/11] sm:aspect-[16/10]">
              <iframe
                title="Peta Lokasi Sekretariat LAZNAS Amaliah"
                src={MAPS_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0"
                allowFullScreen
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
