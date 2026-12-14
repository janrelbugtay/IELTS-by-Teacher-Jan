import React, { useState } from 'react';
import {
  ShoppingBag,
  Sparkles,
  Image as ImageIcon,
  Play,
  Film,
  X
} from 'lucide-react';
import { EraGamesHub } from './EraGamesHub';
import type { RealisticCharacterOptions } from '../utils/realisticCharacterBuilder';

export {
  ERASHOP_CATALOG,
  FISH_BAG_SHOP_UPGRADES,
  resolveActiveCampusPerks,
  type EraShopItem,
  type ActiveCampusPerks
} from '../data/eraShopCatalog';

export { EraShopModal } from './EraShopModal';

// Exact "Life at Kỷ Nguyên Era" photos & "Videos" from Home.tsx
export const ERA_GALLERY_PHOTOS = [
  {
    url: 'https://lh3.googleusercontent.com/d/1-fCPfoRG-EUkT3DqIXhzFHJxQ-QmTM_7',
    title: 'Life at Kỷ Nguyên Era — Moment 1',
    caption: 'A vibrant community of learners achieving their dreams together.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1VetrKou8pNQKGBd-iGHZMlwqALwlRBGG',
    title: 'Life at Kỷ Nguyên Era — Moment 2',
    caption: 'Interactive classroom activities and collaborative English practice.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1_3lzGwmEDN56unEeW6S_DGe2vddHiWpV',
    title: 'Life at Kỷ Nguyên Era — Moment 3',
    caption: 'Building confidence and friendships across every Cambridge & IELTS level.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1gucSgi-fzlN-TDFWMI59HGPXFx7uyGaf',
    title: 'Life at Kỷ Nguyên Era — Moment 4',
    caption: 'Celebrating academic milestones and student achievements.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1iwvqSUapjg5QL4kLlmTSCgv-70aBZc3v',
    title: 'Life at Kỷ Nguyên Era — Moment 5',
    caption: 'Engaging lessons led by dedicated, certified teachers.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1s-QjIXsvF695O5rz2HrgMSwhw5H0QEFn',
    title: 'Life at Kỷ Nguyên Era — Moment 6',
    caption: 'Hands-on teamwork and joyful learning moments at Kỷ Nguyên Era.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1tOj4WMEFtk634gq18dgylYb5gj_jxK0q',
    title: 'Life at Kỷ Nguyên Era — Moment 7',
    caption: 'Students practicing real-world communication with enthusiasm.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1MCsDCEvuik-2gvgKPMXmxkh-nnCzaMG6',
    title: 'Life at Kỷ Nguyên Era — Moment 8',
    caption: 'Modern learning spaces designed for student success.'
  },
  {
    url: 'https://lh3.googleusercontent.com/d/1kefJhlEcA1KG5B8MJt40EsjOFBH2yX1I',
    title: 'Life at Kỷ Nguyên Era — Moment 9',
    caption: 'Unforgettable memories with our Kỷ Nguyên Era family.'
  }
];

export const ERA_GALLERY_VIDEOS = [
  { id: '1m3tRXayFhFQGk7P4TgtK0Vc1kwNvk6-V', title: 'Life at Kỷ Nguyên Era — Highlight Video 1' },
  { id: '1ec3Ee5VTwWkep1L4-strCnOx3evHoE0e', title: 'Life at Kỷ Nguyên Era — Highlight Video 2' },
  { id: '1G39tMBVChShT-bU52uwjHqZV7NYwduhr', title: 'Life at Kỷ Nguyên Era — Highlight Video 3' },
  { id: '1jmkstraxzjwScvee4npqHGiRJOHp1DzA', title: 'Life at Kỷ Nguyên Era — Highlight Video 4' },
  { id: '1UV_enof7q1KvsshgHkSE1ly5qOZKSLBc', title: 'Life at Kỷ Nguyên Era — Highlight Video 5' },
  { id: '1nlYKmV4DLV3xIqRTSYM_AOvvj9ig_qBJ', title: 'Life at Kỷ Nguyên Era — Highlight Video 6' }
];

// ============================================================================
// 2. ERA GALLERY MODAL ("LIFE AT KỶ NGUYÊN ERA" PHOTOS & CAMPUS VIDEOS)
// ============================================================================
interface EraGalleryModalProps {
  isOpen: boolean;
  initialTab?: 'all' | 'photos' | 'videos';
  onClose: () => void;
}

export const EraGalleryModal: React.FC<EraGalleryModalProps> = ({
  isOpen,
  initialTab = 'all',
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'photos' | 'videos'>(initialTab);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<{ url: string; title: string; caption: string } | null>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-[2rem] max-w-6xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-cyan-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-700 via-teal-600 to-blue-700 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center border border-white/25">
              <ImageIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-cyan-200">
                ERAVERSE CAMPUS EXHIBITION HALL
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                Era Gallery — Life at Kỷ Nguyên Era & Videos
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'All Photos & Videos', icon: Sparkles },
                { id: 'photos', label: `Life at Kỷ Nguyên Era Photos (${ERA_GALLERY_PHOTOS.length})`, icon: ImageIcon },
                { id: 'videos', label: `Campus Highlight Videos (${ERA_GALLERY_VIDEOS.length})`, icon: Film }
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-extrabold text-xs border transition-all cursor-pointer ${
                  activeTab === id
                    ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <span className="text-xs font-bold text-slate-500">
            Click any photo to enlarge or any video to watch in HD!
          </span>
        </div>

        {/* Content Scroll */}
        <div className="p-6 overflow-y-auto space-y-10 flex-1">
          {/* SECTION 1: LIFE AT KỶ NGUYÊN ERA PHOTOS */}
          {(activeTab === 'all' || activeTab === 'photos') && (
            <div>
              <div className="text-center max-w-2xl mx-auto mb-6">
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Life at Kỷ Nguyên Era
                </h3>
                <p className="text-slate-500 text-sm sm:text-base mt-1">
                  A vibrant community of learners achieving their dreams together.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {ERA_GALLERY_PHOTOS.map((photo, idx) => (
                  <div
                    key={idx}
                    onClick={() => setLightboxPhoto(photo)}
                    className="group relative rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all cursor-pointer bg-slate-100 aspect-[4/3]"
                  >
                    <img
                      src={photo.url}
                      alt={photo.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider bg-teal-500 text-white px-2.5 py-0.5 rounded-full">
                          Kỷ Nguyên Era
                        </span>
                        <h4 className="text-white font-bold text-sm mt-1">{photo.title}</h4>
                        <p className="text-slate-200 text-xs line-clamp-2">{photo.caption}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 2: VIDEOS */}
          {(activeTab === 'all' || activeTab === 'videos') && (
            <div>
              <div className="text-center max-w-2xl mx-auto mb-6">
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Videos</h3>
                <p className="text-slate-500 text-sm sm:text-base mt-1">
                  Watch highlights and stories from our campus.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {ERA_GALLERY_VIDEOS.map((video) => (
                  <div
                    key={video.id}
                    className="relative w-full aspect-video rounded-3xl overflow-hidden shadow-lg border border-slate-200 bg-slate-950"
                  >
                    {playingVideoId !== video.id ? (
                      <div
                        className="absolute inset-0 cursor-pointer group"
                        onClick={() => setPlayingVideoId(video.id)}
                      >
                        <img
                          src={`https://drive.google.com/thumbnail?id=${video.id}&sz=w1000`}
                          alt={video.title}
                          className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-16 h-16 bg-slate-950/70 group-hover:bg-teal-600 rounded-full flex items-center justify-center transition-colors border-2 border-white/40 shadow-xl">
                            <Play className="w-7 h-7 text-white ml-1" fill="currentColor" />
                          </div>
                        </div>
                        <div className="absolute bottom-3 left-4 right-4 text-white font-bold text-xs truncate">
                          {video.title}
                        </div>
                      </div>
                    ) : (
                      <iframe
                        src={`https://drive.google.com/file/d/${video.id}/preview?autoplay=1&vq=hd1080`}
                        width="100%"
                        height="100%"
                        allow="autoplay; fullscreen"
                        allowFullScreen
                        title={video.title}
                        className="border-0 w-full h-full"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Photo Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-slate-950 rounded-3xl overflow-hidden border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxPhoto.url}
              alt={lightboxPhoto.title}
              className="w-full max-h-[75vh] object-contain bg-black"
              referrerPolicy="no-referrer"
            />
            <div className="p-5 text-white">
              <h4 className="font-black text-lg">{lightboxPhoto.title}</h4>
              <p className="text-slate-300 text-sm mt-1">{lightboxPhoto.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 3. ERAGAMES ARCADE MODAL (HAMSTERENGLISH.ONLINE COMMUNITY HUB + BUBBLE ISLAND)
// ============================================================================
interface EraGamesModalProps {
  isOpen: boolean;
  eraGems: number;
  eraDollars?: number;
  studentCourse?: string;
  playerAvatar?: Partial<RealisticCharacterOptions>;
  onRewardGems: (gemsWon: number, xpWon: number, dollarsWon: number, gameTitle: string) => void;
  onOpenEraShop: () => void;
  onClose: () => void;
}

export const EraGamesModal: React.FC<EraGamesModalProps> = ({
  isOpen,
  eraGems,
  eraDollars = 0,
  studentCourse,
  onRewardGems,
  onOpenEraShop,
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-[2rem] max-w-6xl w-full max-h-[94vh] flex flex-col shadow-2xl border border-purple-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-fuchsia-600 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center border border-white/25 overflow-hidden">
              <img
                src="/assets/aistudio/image_44bb8d05.png"
                alt="Bubble Island"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-purple-200">
                ERAGAMES • HAMSTERENGLISH.ONLINE COMMUNITY HUB • BUBBLE ISLAND
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                EraGames — Community Hub & Bubble Island
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="flex items-center gap-2 bg-slate-950/85 border-2 border-emerald-400/80 rounded-2xl px-3.5 py-2">
              <span className="text-lg">💵</span>
              <div>
                <div className="text-[9px] font-bold uppercase text-emerald-300">Era Dollar</div>
                <div className="text-base font-black text-white tabular-nums">
                  {eraDollars >= 90000000 ? '$∞' : `$${eraDollars.toLocaleString()}`}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenEraShop}
              className="bg-pink-500 hover:bg-pink-600 text-white font-black text-xs px-4 py-3 rounded-2xl shadow-lg flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Spend in ERA SHOP</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Community Hub + Bubble Island Game */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-50">
          <EraGamesHub
            initialCourse={studentCourse}
            externalDollars={eraDollars}
            externalGems={eraGems}
            onWalletReward={onRewardGems}
            onOpenEraShop={onOpenEraShop}
            onClose={onClose}
            compactModal={true}
          />
        </div>
      </div>
    </div>
  );
};
