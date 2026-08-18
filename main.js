/**
 * MARQUINHO NO BEAT — MAIN JAVASCRIPT LOGIC
 * Features: Discography Filter, Real Audio Engine with Prev/Next Playlist Cycling,
 * Streaming Platforms Modal, YouTube & Local MP4 Video Popup, ICP WhatsApp Wizard
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // CONFIGURATION & CONSTANTS
  // ==========================================
  const WHATSAPP_NUMBER = "5511999999999"; 

  // ICP Form State
  const icpData = {
    service: "",
    name: "",
    phone: "",
    city: "",
    date: "",
    budget: "",
    details: ""
  };


  // ==========================================
  // 1. DISCOGRAPHY TABS FILTERING
  // ==========================================
  const tabBtns = document.querySelectorAll('.tab-btn');
  const trackCards = document.querySelectorAll('.track-card');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      trackCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });


  // ==========================================
  // 2. REAL AUDIO ENGINE & PLAYLIST CYCLING
  // ==========================================
  const audio = new Audio();
  let currentTrackIndex = 0;
  let isPlaying = false;

  const audioPlayerBar = document.getElementById('audio-player-bar');
  const playerTitle = document.getElementById('player-title');
  const playerArtist = document.getElementById('player-artist');
  const playerPlayBtn = document.getElementById('player-play-btn');
  const playerPrevBtn = document.getElementById('player-prev-btn');
  const playerNextBtn = document.getElementById('player-next-btn');
  const playerCloseBtn = document.getElementById('player-close-btn');
  
  const currentTimeEl = document.getElementById('player-current-time');
  const totalTimeEl = document.getElementById('player-total-time');
  const progressBarBg = document.getElementById('player-progress-bar');
  const progressFill = document.getElementById('player-progress-fill');
  const waveVisualizer = document.getElementById('wave-visualizer');
  const nowPlayingDisc = document.getElementById('now-playing-disc');

  const playlist = Array.from(trackCards).map((card, idx) => ({
    index: idx,
    title: card.getAttribute('data-title') || 'Hit Marquinho no Beat',
    artist: card.getAttribute('data-artist') || 'Marquinho no Beat',
    cover: card.getAttribute('data-cover') || 'assets/marquinhos-4ace.webp',
    audioUrl: card.getAttribute('data-audio') || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
  }));

  function loadTrack(index) {
    if (index < 0) index = playlist.length - 1;
    if (index >= playlist.length) index = 0;
    
    currentTrackIndex = index;
    const track = playlist[currentTrackIndex];

    audio.src = track.audioUrl;
    playerTitle.textContent = track.title;
    playerArtist.textContent = track.artist;
    
    audioPlayerBar.classList.add('active');
  }

  function playTrack(index) {
    loadTrack(index);
    audio.play().then(() => {
      isPlaying = true;
      updatePlayerUI();
    }).catch(err => {
      console.log("Autoplay prevented:", err);
      isPlaying = true;
      updatePlayerUI();
    });
  }

  function togglePlayPause() {
    if (!audio.src) {
      playTrack(0);
      return;
    }

    if (isPlaying) {
      audio.pause();
      isPlaying = false;
    } else {
      audio.play();
      isPlaying = true;
    }
    updatePlayerUI();
  }

  function nextTrack() {
    playTrack((currentTrackIndex + 1) % playlist.length);
  }

  function prevTrack() {
    playTrack((currentTrackIndex - 1 + playlist.length) % playlist.length);
  }

  function updatePlayerUI() {
    if (isPlaying) {
      playerPlayBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
      waveVisualizer.style.opacity = '1';
      nowPlayingDisc.classList.add('spinning');
    } else {
      playerPlayBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
      waveVisualizer.style.opacity = '0.3';
      nowPlayingDisc.classList.remove('spinning');
    }
  }

  function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  audio.addEventListener('timeupdate', () => {
    if (audio.duration) {
      const progressPercent = (audio.currentTime / audio.duration) * 100;
      progressFill.style.width = `${progressPercent}%`;
      currentTimeEl.textContent = formatTime(audio.currentTime);
      totalTimeEl.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener('ended', () => {
    nextTrack();
  });

  document.querySelectorAll('.play-trigger-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.track-card');
      const idx = parseInt(card.getAttribute('data-index') || '0', 10);
      playTrack(idx);
    });
  });

  playerPlayBtn.addEventListener('click', togglePlayPause);
  playerNextBtn.addEventListener('click', nextTrack);
  playerPrevBtn.addEventListener('click', prevTrack);

  if (progressBarBg) {
    progressBarBg.addEventListener('click', (e) => {
      const rect = progressBarBg.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const width = rect.width;
      if (audio.duration) {
        audio.currentTime = (clickX / width) * audio.duration;
      }
    });
  }

  playerCloseBtn.addEventListener('click', () => {
    audio.pause();
    isPlaying = false;
    updatePlayerUI();
    audioPlayerBar.classList.remove('active');
  });


  // ==========================================
  // 3. STREAMING PLATFORMS LAUNCHER MODAL
  // ==========================================
  const streamModal = document.getElementById('stream-modal');
  const closeStreamBtn = document.getElementById('close-stream-modal');
  const streamModalCover = document.getElementById('stream-modal-cover');
  const streamModalTitle = document.getElementById('stream-modal-title');
  const streamModalArtist = document.getElementById('stream-modal-artist');

  document.querySelectorAll('.open-stream-modal-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const title = btn.getAttribute('data-title') || 'Música';
      const artist = btn.getAttribute('data-artist') || 'Marquinho no Beat';
      const cover = btn.getAttribute('data-cover') || 'assets/marquinhos-4ace.webp';

      streamModalTitle.textContent = title;
      streamModalArtist.textContent = artist;
      streamModalCover.src = cover;

      streamModal.classList.add('active');
    });
  });

  closeStreamBtn.addEventListener('click', () => {
    streamModal.classList.remove('active');
  });

  streamModal.addEventListener('click', (e) => {
    if (e.target === streamModal) {
      streamModal.classList.remove('active');
    }
  });


  // ==========================================
  // 4. VIDEO POPUP MODAL (YOUTUBE & LOCAL MP4)
  // ==========================================
  const videoModal = document.getElementById('video-modal');
  const closeVideoBtn = document.getElementById('close-video-modal');
  const youtubeIframe = document.getElementById('youtube-iframe');
  const localVideoPlayer = document.getElementById('local-video-player');
  const videoModalTitle = document.getElementById('video-modal-title');

  // YouTube Videos
  document.querySelectorAll('.open-video-modal').forEach(card => {
    card.addEventListener('click', () => {
      const ytid = card.getAttribute('data-ytid');
      const title = card.getAttribute('data-title');

      localVideoPlayer.pause();
      localVideoPlayer.style.display = 'none';

      youtubeIframe.style.display = 'block';
      youtubeIframe.src = `https://www.youtube.com/embed/${ytid}?autoplay=1`;
      videoModalTitle.textContent = title;
      videoModal.classList.add('active');
    });
  });

  // Local Show Video MP4 (show-marquinhos.mp4)
  document.querySelectorAll('.open-local-video').forEach(card => {
    card.addEventListener('click', () => {
      const videoSrc = card.getAttribute('data-videosrc');
      const title = card.getAttribute('data-title');

      youtubeIframe.src = '';
      youtubeIframe.style.display = 'none';

      localVideoPlayer.style.display = 'block';
      localVideoPlayer.src = videoSrc;
      localVideoPlayer.play();

      videoModalTitle.textContent = title;
      videoModal.classList.add('active');
    });
  });

  closeVideoBtn.addEventListener('click', () => {
    videoModal.classList.remove('active');
    youtubeIframe.src = '';
    localVideoPlayer.pause();
  });

  videoModal.addEventListener('click', (e) => {
    if (e.target === videoModal) {
      videoModal.classList.remove('active');
      youtubeIframe.src = '';
      localVideoPlayer.pause();
    }
  });


  // ==========================================
  // 5. INTERACTIVE ICP MODAL & WIZARD
  // ==========================================
  const icpModal = document.getElementById('icp-modal');
  const closeIcpBtn = document.getElementById('close-icp-modal');
  const openIcpBtns = document.querySelectorAll('.open-icp-btn');

  const step1 = document.querySelector('.step-1');
  const step2 = document.querySelector('.step-2');
  const step3 = document.querySelector('.step-3');

  const stepDots = document.querySelectorAll('.step-dot');
  const icpOptBtns = document.querySelectorAll('.icp-opt-btn');
  const nextStepBtn2 = document.querySelector('.next-step-btn-2');
  const prevStepBtns = document.querySelectorAll('.prev-step-btn');

  const icpForm = document.getElementById('icp-form');

  openIcpBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const defaultService = btn.getAttribute('data-service');
      if (defaultService) {
        icpData.service = defaultService;
      }
      icpModal.classList.add('active');
      goToStep(1);
    });
  });

  closeIcpBtn.addEventListener('click', () => {
    icpModal.classList.remove('active');
  });

  icpModal.addEventListener('click', (e) => {
    if (e.target === icpModal) {
      icpModal.classList.remove('active');
    }
  });

  function goToStep(stepNum) {
    step1.classList.remove('active');
    step2.classList.remove('active');
    step3.classList.remove('active');

    stepDots.forEach(dot => dot.classList.remove('active'));

    if (stepNum === 1) {
      step1.classList.add('active');
      stepDots[0].classList.add('active');
    } else if (stepNum === 2) {
      step2.classList.add('active');
      stepDots[0].classList.add('active');
      stepDots[1].classList.add('active');
    } else if (stepNum === 3) {
      step3.classList.add('active');
      stepDots[0].classList.add('active');
      stepDots[1].classList.add('active');
      stepDots[2].classList.add('active');
    }
  }

  icpOptBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      icpOptBtns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      icpData.service = btn.getAttribute('data-value');
      
      setTimeout(() => {
        goToStep(2);
      }, 250);
    });
  });

  nextStepBtn2.addEventListener('click', () => {
    const name = document.getElementById('icp-name').value.trim();
    const phone = document.getElementById('icp-phone').value.trim();
    const city = document.getElementById('icp-city').value.trim();

    if (!name || !phone) {
      alert("Por favor, preencha seu Nome e WhatsApp para prosseguir.");
      return;
    }

    icpData.name = name;
    icpData.phone = phone;
    icpData.city = city || "Não informada";

    goToStep(3);
  });

  prevStepBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (step3.classList.contains('active')) {
        goToStep(2);
      } else if (step2.classList.contains('active')) {
        goToStep(1);
      }
    });
  });

  icpForm.addEventListener('submit', (e) => {
    e.preventDefault();

    icpData.date = document.getElementById('icp-date').value.trim() || "A combinar";
    icpData.budget = document.getElementById('icp-budget').value;
    icpData.details = document.getElementById('icp-details').value.trim() || "Sem observações adicionais.";

    const message = `🔥 *SOLICITAÇÃO — MARQUINHO NO BEAT* 🔥\n\n` +
      `📌 *Objetivo:* ${icpData.service || "Atendimento Geral"}\n` +
      `👤 *Nome:* ${icpData.name}\n` +
      `📱 *Contato:* ${icpData.phone}\n` +
      `📍 *Cidade/UF:* ${icpData.city}\n` +
      `📅 *Data/Prazo:* ${icpData.date}\n` +
      `💰 *Orçamento:* ${icpData.budget}\n` +
      `💬 *Detalhes:* ${icpData.details}\n\n` +
      `_Enviado através do site oficial._`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank');
    icpModal.classList.remove('active');
  });

});
