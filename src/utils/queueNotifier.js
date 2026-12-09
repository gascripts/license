// Audio, Vibration & Speech Synthesis Notifications for Customer Queue Calling

import { sound } from './audio';

/**
 * Triggers mobile device vibration with rhythmic pulses
 * @param {number[]} pattern - Vibration pulse sequence in ms
 */
export function vibrateMobile(pattern = [400, 200, 400, 200, 600]) {
  try {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  } catch (err) {
    console.warn('Vibration API error or blocked:', err);
  }
}

/**
 * Plays high-quality dual chime bell sound
 */
export function playQueueChime() {
  try {
    sound.readyAlert();
  } catch (err) {
    console.warn('Queue chime failed:', err);
  }
}

/**
 * Helper to get best available Thai speech synthesis voice
 */
function getBestThaiVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find(
      (v) =>
        v.lang === 'th-TH' ||
        v.lang === 'th_TH' ||
        v.lang.toLowerCase().startsWith('th') ||
        /thai|premwadee|niwat|achara/i.test(v.name)
    ) || null
  );
}

/**
 * Announces queue calling in natural Thai speech using Web Speech API
 * @param {string} queueNo - Queue number e.g. "Q-01" or "Q-4"
 * @param {Array} items - Order items list
 * @param {string} customerName - Optional customer name
 * @param {string} tableNo - Optional table number
 */
export function speakQueueCallThai(queueNo, items = [], customerName = '', tableNo = '') {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    // Ensure audio/speech engine is active
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.cancel();

    // 1. Format readable Thai Queue Number e.g. "Q-04" -> "คิวที่ 4", "Q-12" -> "คิวที่ 12"
    let readableQueue = '';
    const rawQueue = String(queueNo || '').trim();
    const qMatch = rawQueue.match(/^Q-?0*(\d+)/i);
    const nbMatch = rawQueue.match(/^NB-0*(\d+)/i);

    if (qMatch) {
      readableQueue = `คิวที่ ${qMatch[1]}`;
    } else if (nbMatch) {
      readableQueue = `ออเดอร์ ${nbMatch[1]}`;
    } else if (rawQueue) {
      readableQueue = `คิว ${rawQueue}`;
    } else {
      readableQueue = 'ท่านต่อไป';
    }

    // 2. Format customer name & table
    const cleanName = customerName && !['ลูกค้า', 'ทั่วไป', 'ลูกค้าหน้าร้าน', 'ลูกค้าสมาชิก'].includes(customerName.trim())
      ? `คุณ ${customerName.trim()}`
      : '';
    const cleanTable = tableNo && String(tableNo).trim() && String(tableNo).trim() !== 'null'
      ? `โต๊ะ ${String(tableNo).trim()}`
      : '';

    // 3. Format ordered drink items e.g. "ชาไทยพรีเมียมเอ็กซ์ตร้า 1 แก้ว และ ชานมไต้หวัน 2 แก้ว"
    const validItems = (Array.isArray(items) ? items : []).filter(
      (it) => it && (it.name || it.drinkName || it.drink_name)
    );

    let itemListText = '';
    if (validItems.length > 0) {
      const itemNames = validItems.slice(0, 4).map((it) => {
        const name = it.name || it.drinkName || it.drink_name || 'เครื่องดื่ม';
        const qty = it.quantity || 1;
        return `${name} ${qty} แก้ว`;
      });

      if (itemNames.length === 1) {
        itemListText = itemNames[0];
      } else if (itemNames.length === 2) {
        itemListText = `${itemNames[0]} และ ${itemNames[1]}`;
      } else {
        itemListText = `${itemNames.slice(0, -1).join(', ')} และ ${itemNames[itemNames.length - 1]}`;
      }
    }

    // 4. Construct natural polite Thai announcement sentence
    const recipientParts = [readableQueue, cleanTable, cleanName].filter(Boolean).join(' ');
    const itemsPart = itemListText ? ` รายการ ${itemListText}` : '';
    const speechText = `ขอเชิญ${recipientParts} รับเครื่องดื่มที่เคาน์เตอร์ค่ะ${itemsPart} ขอบคุณค่ะ`;

    // 5. Build SpeechSynthesisUtterance
    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = 'th-TH';
    utterance.rate = 0.95;
    utterance.pitch = 1.05;

    // Retain global reference to prevent garbage collection in Chromium
    window._activeQueueUtterance = utterance;
    utterance.onend = () => {
      window._activeQueueUtterance = null;
    };
    utterance.onerror = (e) => {
      console.warn('[TTS] Speech error:', e);
      window._activeQueueUtterance = null;
    };

    const doSpeak = () => {
      const thaiVoice = getBestThaiVoice();
      if (thaiVoice) {
        utterance.voice = thaiVoice;
      }
      window.speechSynthesis.speak(utterance);
    };

    // Chrome requires a small tick after cancel() before speaking
    setTimeout(() => {
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        doSpeak();
      } else {
        window.speechSynthesis.onvoiceschanged = () => {
          doSpeak();
        };
        setTimeout(doSpeak, 150);
      }
    }, 60);
  } catch (err) {
    console.warn('[TTS] Speech synthesis failed:', err);
  }
}

/**
 * Complete alert sequence: Vibration + Chime + Thai Voice TTS
 */
export function triggerFullQueueAlert(order) {
  if (!order) return;
  // 1. Vibrate mobile device
  vibrateMobile([500, 250, 500, 250, 800]);

  // 2. Play counter chime fanfare
  playQueueChime();

  // 3. Announce in Thai after chime sound finishes (approx 500ms)
  setTimeout(() => {
    speakQueueCallThai(
      order.queueNo || order.orderNo,
      order.items || [],
      order.customerName || '',
      order.tableNo || ''
    );
  }, 500);
}
