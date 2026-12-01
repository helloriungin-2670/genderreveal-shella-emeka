import surfaces from './assets/surfaces.webp'
import cutouts from './assets/cutouts.webp'
import family from './assets/family.webp'
import bgmAudio from './assets/bgm.mp3'
import atlas from './atlas.json'

export const music = {
  src: bgmAudio,
  title: 'Shella & Emeka Gender Reveal Music',
}

const standing = (id, src, crop, width, depth, x = 0, mirrored = false, sway, glow) => ({
  id,
  src,
  crop,
  width,
  height: (width * crop[3]) / crop[2],
  depth,
  x,
  mirrored,
  sway,
  glow,
})

const textAnim = { type: 'clarify', dur: 1850, intensity: 0.5 }

// Google Apps Script Web App URL for syncing RSVPs to Google Sheets.
export const rsvpEndpoint =
  'https://script.google.com/macros/s/AKfycbwNjYbUuGs1gV9ED7MLf64Q6y2ZVyaLfd9F0fLyTCYgCXjqVZCsvLrfe6FyNCQ5CdB2nQ/exec'

export const content = {
  envelope: {
    brand: 'riungin.id',
    initials: 'Shella & Emeka',
    subtitle: 'Baby Gender Reveal',
    guestPrefix: 'Kepada Yth.',
    defaultGuest: 'Tamu Undangan',
    date: '10.12.26',
    openLabel: 'Buka undangan',
    closeLabel: 'Tutup undangan',
  },
  heading: {
    title: 'Gender Reveal',
    subtitle: 'The Bolu Ketan Family',
  },
  nameplate: {
    names: 'Shella & Emeka',
    event: 'Gender Reveal',
    dateTime: '10 Desember 2026 · 15.00 - Selesai',
    venue: 'Pejaten Terrace - Jakarta Selatan',
    venueMapUrl: 'https://maps.app.goo.gl/SHX6JBT4xJtNtfAW7',
    note: 'A little secret, a lot of love, and one big surprise!\nJoin us to discover — is it a boy or a girl?',
    signoff: 'Love, Shella & Emeka',
  },
  rsvp: {
    triggerLabel: 'Konfirmasi Kehadiran',
    question: 'Apakah Anda akan hadir?',
    yesLabel: 'Hadir',
    noLabel: 'Tidak Hadir',
    nameLabel: 'Nama Anda',
    namePlaceholder: 'Tulis nama Anda...',
    guessLabel: 'Tebakan Anda: Boy atau Girl?',
    boyLabel: 'Boy',
    girlLabel: 'Girl',
    dresscodeLabel: 'Dresscode:',
    dresscodePrefix: 'Dengan senang hati, kami persilakan mengenakan busana bernuansa',
    dresscodeBlue: 'Biru',
    dresscodePink: 'Pink',
    dresscodeSuffix: 'sesuai tebakan gender pilihan Anda.',
    submitLabel: 'Submit Konfirmasi',
    confirmedTitle: 'Anda sudah konfirmasi',
    changeLabel: 'Ubah',
  },
}

export const design = {
  id: 'genderreveal-shella-emeka',
  textAnim,
  cover: {
    upperAccent: { art: cutouts, crop: atlas.decor },
    art: surfaces,
    crop: atlas.backdrop,
    grain: surfaces,
    grainCrop: atlas.grain,
    seal: cutouts,
    sealCrop: atlas.seal,
    sealY: 57.5,
    color: '#f4efe7',
    foil: '#6e523f',
    initialsY: 34.5,
    subtitleY: 43.2,
    guestY: 79,
    dateY: 91.5,
    upperShape: 'polygon(0 0, 100% 0, 100% 24%, 54% 66.0%, 52% 67.1%, 50% 67.5%, 48% 67.1%, 46% 66.0%, 0 24%)',
    lowerShape: 'polygon(0 87%, 50% 42%, 100% 87%, 100% 100%, 0 100%)',
    lowerEdgeShape: 'polygon(0 87%, 50% 42%, 100% 87%, 100% 87.3%, 50% 42.3%, 0 87.3%)',
  },
  backdrop: {
    art: surfaces,
    crop: atlas.backdrop,
    titleInk: '#6e4e3a',
    subtitleInk: '#786655',
  },
  floor: {
    art: surfaces,
    crop: atlas.floor,
  },
  layers: [
    // Family smaller behind; larger twin babies tucked cleanly against family's lower edge; side balloons at front flanks
    standing('gender-reveal-family', family, atlas.family, 196, 42, 0),
    standing('gender-reveal-twins', cutouts, atlas.main, 268, 120, 0),
    standing('gender-reveal-balloons', cutouts, atlas.decor, 68, 212, -148, false, 4.8),
    standing('gender-reveal-balloons', cutouts, atlas.decor, 68, 212, 148, true, 4.8),
  ],
  nameplate: {
    art: cutouts,
    crop: atlas.plate,
    width: 288,
    height: 176,
    fields: [
      { key: 'names', y: 23, size: 0.065, ink: '#6c4c38', font: 'display-name' },
      { key: 'event', y: 34, size: 0.039, ink: '#718160', font: 'serif', tracking: '.04em' },
      { key: 'dateTime', y: 43, size: 0.033, ink: '#6c4c38', font: 'serif', tracking: '.01em' },
      { key: 'venue', kind: 'location', mapKey: 'venueMapUrl', y: 51, size: 0.025, ink: '#665445', font: 'caps', tracking: '.04em' },
      { key: 'note', y: 60, size: 0.031, ink: '#5c4636', font: 'note' },
      { key: 'signoff', y: 78.5, size: 0.032, ink: '#5a3f2d', font: 'signoff' },
    ],
  },
}
