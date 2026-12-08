let voicesPrimed = false;

export function primeVoices() {
  if (voicesPrimed) return;
  voicesPrimed = true;
  const u = new SpeechSynthesisUtterance('');
  u.volume = 0;
  u.rate = 1;
  window.speechSynthesis.speak(u);
}

function getBestVoice() {
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  // Cari suara pria Indonesia
  const idMaleVoices = voices.filter(v => {
    const name = v.name.toLowerCase();
    return v.lang.toLowerCase().startsWith('id') && (
      name.includes('male') || name.includes('pria') || name.includes('laki') || name.includes('andika')
    );
  });
  if (idMaleVoices.length > 0) return idMaleVoices[0];

  // Cari suara Indonesia apapun
  const idVoices = voices.filter(v => v.lang.toLowerCase().startsWith('id'));
  if (idVoices.length > 0) return idVoices[0];

  // Fallback: suara apapun yang bukan jelas wanita
  const neutral = voices.find(v => {
    const name = v.name.toLowerCase();
    return name.includes('male') || (!name.includes('female') && !name.includes('woman'));
  });
  if (neutral) return neutral;

  return voices[0];
}

export function speakCall(nomor, counterName, rate = 0.85) {
  try {
    const msg = `Nomor Antrian ${nomor}, silakan menuju ${counterName}`;
    const utterance = new SpeechSynthesisUtterance(msg);
    utterance.lang = 'id-ID';
    utterance.rate = rate;
    utterance.volume = 1;
    utterance.pitch = 1.0;

    const voice = getBestVoice();
    if (voice) utterance.voice = voice;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } catch {}
}