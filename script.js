// --- PRESET TANIMLARI (DOSYANIN EN BAŞI) ---
const PRESETS = [
    // ... (Preset listesi aynı kalıyor) ...
    { name: "Temel Synth 🎹", type: "MonoSynth", settings: { oscillator: { type: "sawtooth" }, envelope: { attack: 0.05, decay: 0.4, sustain: 0.5, release: 1 } } },
    { name: "Plucked String 🎸", type: "PluckSynth", settings: { attackNoise: 1, dampening: 4000, resonance: 0.9 } },
    { name: "Brass Horn 🎺", type: "FMSynth", settings: { harmonicity: 3.01, modulationIndex: 10, envelope: { attack: 0.3, decay: 0.3, sustain: 0.8, release: 1.2 } } },
    { name: "Organ Lead 🎼", type: "AMSynth", settings: { harmonicity: 0.5, detune: 0, volume: -5, portamento: 0.05, oscillator: { type: "sine" } } },
    { name: "8-Bit Game 👾", type: "AMSynth", settings: { harmonicity: 2, detune: 0, volume: -8, oscillator: { type: "square" }, envelope: { attack: 0.01, decay: 0.1, sustain: 0.2, release: 0.8 } } },
    { name: "Wobbly Bass 🔊", type: "MonoSynth", settings: { filter: { Q: 6, type: "lowpass", rolloff: -24 }, oscillator: { type: "sawtooth" }, envelope: { attack: 0.02, decay: 0.1, sustain: 0.2, release: 0.5 } } },
    { name: "Violin 🎻", type: "Synth", settings: { oscillator: { type: "triangle" }, envelope: { attack: 0.5, decay: 0.4, sustain: 0.7, release: 1.5 } } },
    { name: "Flute 🌬️", type: "FMSynth", settings: { harmonicity: 1.5, modulationIndex: 2, envelope: { attack: 0.1, decay: 0.6, sustain: 0.4, release: 1 } } },
    { name: "Chorus Pad 😇", type: "AMSynth", settings: { harmonicity: 1.5, detune: 10, volume: -10, oscillator: { type: "triangle" }, envelope: { attack: 1.5, decay: 0.5, sustain: 0.7, release: 3.0 } } },
    { name: "Buzzer 🚨", type: "NoiseSynth", settings: { noise: { type: "white" }, envelope: { attack: 0.005, decay: 0.1, sustain: 0 } } },
    { name: "Marimba 🎶", type: "PluckSynth", settings: { attackNoise: 0.5, dampening: 800, resonance: 0.7, release: 0.8 } },
    { name: "Retro Sine 📺", type: "Synth", settings: { oscillator: { type: "sine" }, envelope: { attack: 0.01, decay: 0.5, sustain: 0.1, release: 0.5 } } },
    { name: "Saw Lead ⚡", type: "MonoSynth", settings: { oscillator: { type: "sawtooth" } } },
    { name: "Square Bass 🔲", type: "MonoSynth", settings: { oscillator: { type: "square" }, envelope: { attack: 0.01, decay: 0.2 } } },
    { name: "Clean Triangle 🔺", type: "Synth", settings: { oscillator: { type: "triangle" } } },
    { name: "Deep Sub 🌑", type: "MonoSynth", settings: { oscillator: { type: "sine" }, volume: -15, envelope: { attack: 0.1, decay: 0.3 } } },
    { name: "Fast Pluck ✨", type: "PluckSynth", settings: { attackNoise: 1, dampening: 10000 } },
    { name: "Slow Attack 🕰️", type: "Synth", settings: { envelope: { attack: 2.0, decay: 0.5, sustain: 0.5, release: 2.0 } } },
    { name: "Gated 🚧", type: "MonoSynth", settings: { envelope: { attack: 0.01, decay: 0.05, sustain: 0, release: 0.1 } } },
    { name: "Metallic FM 🤖", type: "FMSynth", settings: { harmonicity: 7, modulationIndex: 12 } },
];
let currentSynth; // Aktif sentetizörü tutacak değişken
let arpeggiator; // Arpeggiator örneğini tutacak değişken


window.onload = function() {
    
    // --- TEMEL KURULUM ---
    
    document.body.addEventListener('click', () => {
        if (Tone.context.state !== 'running') {
            Tone.context.resume();
        }
    }, { once: true });

    // Global Master Volume düğümü ve Analizör
    const masterVolume = new Tone.Volume(-6).toDestination();
    const analyzer = new Tone.Analyser("waveform", 512); // Görselleştirici
    masterVolume.connect(analyzer); // Analizörü Master'a bağla

    // --- Efekt Modülleri ve Durumları ---
    
    const filter = new Tone.Filter(15000, "lowpass");
    const filterGain = new Tone.Gain(1);

    const reverb = new Tone.Reverb({ decay: 3, preDelay: 0.01 });
    reverb.wet.value = 0.3;
    const reverbGain = new Tone.Gain(1);

    const delay = new Tone.PingPongDelay({ delayTime: 0.4, feedback: 0.4, wet: 0.5 });
    const delayGain = new Tone.Gain(1);

    const phaser = new Tone.Phaser({ frequency: 3, octaves: 3, baseFrequency: 350 });
    const phaserGain = new Tone.Gain(1);
    
    const tremolo = new Tone.Tremolo(9, 0.7).start();
    const tremoloGain = new Tone.Gain(1);

    const chorus = new Tone.Chorus(1.5, 2.5, 0.5).start(); // YENİ EFEKT
    const chorusGain = new Tone.Gain(1);

    const bitcrusher = new Tone.BitCrusher(8); // YENİ EFEKT
    const bitcrusherGain = new Tone.Gain(1);

    // Efekt zincirini ve durumlarını tutan dizi (Sıra önemlidir)
    const effectChain = [
        { id: 'filter', node: filter, gain: filterGain, status: true },
        { id: 'phaser', node: phaser, gain: phaserGain, status: true },
        { id: 'delay', node: delay, gain: delayGain, status: true },
        { id: 'reverb', node: reverb, gain: reverbGain, status: true },
        { id: 'tremolo', node: tremolo, gain: tremoloGain, status: true },
        { id: 'chorus', node: chorus, gain: chorusGain, status: true },
        { id: 'bitcrusher', node: bitcrusher, gain: bitcrusherGain, status: true }
    ];

    // --- SES ZİNCİRİ YÖNETİMİ ---
    
    function rebuildChain() {
        // 1. Tüm düğümleri bağlantıdan çıkar
        if (currentSynth) currentSynth.disconnect();
        effectChain.forEach(eff => eff.node.disconnect());
        effectChain.forEach(eff => eff.gain.disconnect());
        
        // 2. Zincirin başlangıç noktasını (currentSynth) al
        let currentSource = currentSynth; 

        // 3. Efektler arasında döngü yap ve bağlantıları kur
        effectChain.forEach((effect) => {
            if (!currentSource) return;

            currentSource.disconnect(); 

            if (effect.status) {
                // Efekt AÇIK: Kaynak -> Efekt Düğümü -> Gain Düğümü
                currentSource.connect(effect.node);
                effect.node.connect(effect.gain);
                currentSource = effect.gain; // Sonraki adım için kaynak Gain
            } else {
                // Efekt KAPALI (Bypass): Kaynak -> Direkt Gain Düğümü
                currentSource.connect(effect.gain); 
                currentSource = effect.gain; // Sonraki adım için kaynak Gain
            }
        });

        // 4. Zincirin son düğümünü Master'a bağla
        if (currentSource) {
            currentSource.connect(masterVolume);
        }
    }
    
    function toggleEffect(effectId) {
        const effect = effectChain.find(e => e.id === effectId);
        if (!effect) return;

        effect.status = !effect.status; 
        rebuildChain(); 
        return effect.status;
    }


    // --- PRESET YÜKLEME VE ADSR YÖNETİMİ ---
    
    const presetListElement = document.getElementById('preset-list');
    const oscModule = document.querySelector('.oscillator-module');

    function loadPreset(preset) {
        if (currentSynth) currentSynth.dispose();
        
        // PolySynth, birden fazla nota çalmayı mümkün kılar
        if (preset.type === "PluckSynth" || preset.type === "NoiseSynth") {
            currentSynth = new Tone[preset.type](preset.settings);
        } else {
            currentSynth = new Tone.PolySynth(Tone[preset.type], preset.settings);
        }
        
        rebuildChain(); 
        
        // ADSR Sürgülerini güncelle (Sadece MonoSynth, Synth, FMSynth, AMSynth için geçerlidir)
        const adsr = currentSynth.get().envelope || currentSynth.get().options.envelope;
        if(adsr) {
            document.querySelector('[data-param="attack"]').value = adsr.attack || 0.05;
            document.querySelector('[data-param="decay"]').value = adsr.decay || 0.4;
            document.querySelector('[data-param="sustain"]').value = adsr.sustain || 0.5;
            document.querySelector('[data-param="release"]').value = adsr.release || 1;
        }


        // ... (Görsel işaretler ve Osilatör görünürlüğü aynı kalıyor) ...
        document.querySelectorAll('.preset-item').forEach(el => el.classList.remove('active-preset'));
        const activeEl = document.querySelector(`[data-preset-name="${preset.name}"]`);
        if (activeEl) activeEl.classList.add('active-preset');

        if (preset.type === 'NoiseSynth' || preset.type === 'PluckSynth') {
            oscModule.style.opacity = 0.5;
            oscModule.title = 'Bu preset Osilatör ayarlarını kullanmaz.';
        } else {
            oscModule.style.opacity = 1;
            oscModule.title = '';
        }
    }

    // Preset menüsünü oluştur
    PRESETS.forEach((preset) => {
        const item = document.createElement('div');
        item.className = 'preset-item';
        item.textContent = preset.name;
        item.setAttribute('data-preset-name', preset.name);
        
        item.addEventListener('click', () => {
            loadPreset(preset);
            document.getElementById('side-panel').classList.remove('open');
        });
        presetListElement.appendChild(item);
    });

    // Başlangıçta ilk preseti yükle
    loadPreset(PRESETS[0]);


    // --- ARPEGGIATOR KONTROLÜ ---
    const playingNotes = new Set(); // Aynı anda basılan notaları tutar

    function startArpeggiator() {
        // Eski arpej varsa durdur
        if (arpeggiator) arpeggiator.stop();
        
        const mode = document.getElementById('arp-mode').value;
        const bpm = document.getElementById('tempo').value;
        
        if (mode === 'none' || playingNotes.size === 0) {
            Tone.Transport.stop();
            return;
        }

        const notesArray = Array.from(playingNotes).sort(); // Notaları sırala
        Tone.Transport.bpm.value = bpm;
        
        arpeggiator = new Tone.Pattern((time, note) => {
            // Arpej vuruşunda sesi çal
            if (currentSynth.triggerAttackRelease) {
                 currentSynth.triggerAttackRelease(note, "8n", time);
            }
        }, notesArray, mode);
        
        arpeggiator.interval = "8n"; // Vuruş aralığı
        arpeggiator.start(0);
        Tone.Transport.start();
    }

    // --- KLAVYE KONTROLÜ (Arpeggiator Entegrasyonu) ---

    let currentOctave = 4;
    const notesPerOctave = 12; 
    const keyMap = { 'a': 0, 'w': 1, 's': 2, 'e': 3, 'd': 4, 'f': 5, 't': 6, 'g': 7, 'y': 8, 'h': 9, 'u': 10, 'j': 11 };
    const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const keyboardElement = document.getElementById('piano-keyboard');
    const octaveDisplay = document.getElementById('current-octave');

    function createNotes(octave) {
        keyboardElement.innerHTML = '';
        for (let i = 0; i < 12; i++) {
            const note = NOTE_NAMES[i] + octave;
            const isBlackKey = note.includes('#');
            const keyDiv = document.createElement('div');
            keyDiv.className = `key ${isBlackKey ? 'black-key' : 'white-key'}`;
            keyDiv.setAttribute('data-note', note);
            keyDiv.setAttribute('data-key-index', i);
            keyDiv.innerHTML = `<span class="key-note">${note}</span>`;
            keyboardElement.appendChild(keyDiv);
        }
    }
    createNotes(currentOctave);
    octaveDisplay.textContent = currentOctave;

    // Fare Olayları
    function handleNoteOn(note, keyDiv) {
        if (!keyDiv.classList.contains('active')) {
            keyDiv.classList.add('active');
            
            // Arpeggiator devre dışıysa, notayı normal çal
            if (document.getElementById('arp-mode').value === 'none') {
                 if (currentSynth && currentSynth.triggerAttack) currentSynth.triggerAttack(note);
            }
            playingNotes.add(note);
            startArpeggiator(); 
        }
    }

    function handleNoteOff(note, keyDiv) {
        keyDiv.classList.remove('active');
        
        // Arpeggiator devre dışıysa, notayı normal bırak
        if (document.getElementById('arp-mode').value === 'none') {
            if (currentSynth && currentSynth.triggerRelease) currentSynth.triggerRelease();
        }
        
        playingNotes.delete(note);
        if (playingNotes.size === 0) {
            if (arpeggiator) arpeggiator.stop();
            Tone.Transport.stop();
        }
    }

    keyboardElement.addEventListener('mousedown', (e) => {
        const keyDiv = e.target.closest('.key');
        if (keyDiv) {
            handleNoteOn(keyDiv.getAttribute('data-note'), keyDiv);
        }
    });

    keyboardElement.addEventListener('mouseup', (e) => {
        const keyDiv = e.target.closest('.key');
        if (keyDiv) {
            handleNoteOff(keyDiv.getAttribute('data-note'), keyDiv);
        }
    });
    
    // Klavye Olayları (PC klavyesi)
    window.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();
        if (keyMap.hasOwnProperty(key)) {
            const noteIndex = keyMap[key];
            const note = NOTE_NAMES[noteIndex] + currentOctave;
            const keyDiv = keyboardElement.querySelector(`[data-key-index="${noteIndex}"]`);

            if (keyDiv && !keyDiv.classList.contains('active')) {
                handleNoteOn(note, keyDiv);
            }
        }
    });

    window.addEventListener('keyup', (e) => {
        const key = e.key.toLowerCase();
        if (keyMap.hasOwnProperty(key)) {
            const noteIndex = keyMap[key];
            const note = NOTE_NAMES[noteIndex] + currentOctave;
            const keyDiv = keyboardElement.querySelector(`[data-key-index="${noteIndex}"]`);
            if (keyDiv) handleNoteOff(note, keyDiv);
        }
    });

    // Oktav Kontrolü
    document.getElementById('octave-up').addEventListener('click', () => {
        if (currentOctave < 6) currentOctave++;
        createNotes(currentOctave);
        octaveDisplay.textContent = currentOctave;
    });

    document.getElementById('octave-down').addEventListener('click', () => {
        if (currentOctave > 2) currentOctave--;
        createNotes(currentOctave);
        octaveDisplay.textContent = currentOctave;
    });


    // --- MODÜL AYARLARI KONTROLÜ VE TOGGLE ---
    
    // Toggle Butonu Olay Dinleyicisi
    document.querySelectorAll('.effect-toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const effectId = e.target.getAttribute('data-effect-id');
            const newStatus = toggleEffect(effectId);

            if (newStatus) {
                e.target.classList.add('active-toggle');
                e.target.textContent = 'ON';
            } else {
                e.target.classList.remove('active-toggle');
                e.target.textContent = 'OFF';
            }
        });
    });

    // Ana Ses Kontrolü
    document.getElementById('master-volume').addEventListener('input', (e) => {
        masterVolume.volume.value = parseFloat(e.target.value); 
    });

    // ADSR Sürgüleri
    document.querySelectorAll('.adsr-slider').forEach(slider => {
        slider.addEventListener('input', (e) => {
            const param = e.target.getAttribute('data-param');
            const value = parseFloat(e.target.value);
            
            // Eğer PolySynth ise .set() metodunu kullan
            if (currentSynth && currentSynth.set) {
                currentSynth.set({ envelope: { [param]: value } });
            }
        });
    });

    // Osilatör
    document.getElementById('waveform').addEventListener('change', (e) => {
        if(currentSynth && currentSynth.set) currentSynth.set({ oscillator: { type: e.target.value } });
    });
    
    // Arpeggiator ve Tempo
    document.getElementById('tempo').addEventListener('input', (e) => {
        Tone.Transport.bpm.value = parseFloat(e.target.value);
    });
    document.getElementById('arp-mode').addEventListener('change', startArpeggiator); // Mod değişince başlat

    // Filtre
    document.getElementById('filter-freq').addEventListener('input', (e) => { filter.frequency.value = parseFloat(e.target.value); });
    document.querySelector('[data-effect="filter"] .volume-dial').addEventListener('input', (e) => { filterGain.gain.value = parseFloat(e.target.value); });
    
    // Reverb
    document.getElementById('reverb-mix').addEventListener('input', (e) => { reverb.wet.value = parseFloat(e.target.value); });
    document.querySelector('[data-effect="reverb"] .volume-dial').addEventListener('input', (e) => { reverbGain.gain.value = parseFloat(e.target.value); });
    
    // Delay
    document.getElementById('delay-time').addEventListener('input', (e) => { delay.delayTime.value = parseFloat(e.target.value); });
    document.querySelector('[data-effect="delay"] .volume-dial').addEventListener('input', (e) => { delayGain.gain.value = parseFloat(e.target.value); });
    
    // Phaser
     document.getElementById('phaser-freq').addEventListener('input', (e) => { phaser.frequency.value = parseFloat(e.target.value); });
    document.querySelector('[data-effect="phaser"] .volume-dial').addEventListener('input', (e) => { phaserGain.gain.value = parseFloat(e.target.value); });

    // Tremolo
    document.getElementById('tremolo-depth').addEventListener('input', (e) => { tremolo.depth.value = parseFloat(e.target.value); });
    document.querySelector('[data-effect="tremolo"] .volume-dial').addEventListener('input', (e) => { tremoloGain.gain.value = parseFloat(e.target.value); });

    // Chorus (YENİ)
    document.getElementById('chorus-rate').addEventListener('input', (e) => { chorus.rate = parseFloat(e.target.value); });
    document.querySelector('[data-effect="chorus"] .volume-dial').addEventListener('input', (e) => { chorusGain.gain.value = parseFloat(e.target.value); });

    // BitCrusher (YENİ)
    document.getElementById('bitcrusher-bits').addEventListener('input', (e) => { bitcrusher.bits = parseFloat(e.target.value); });
    document.querySelector('[data-effect="bitcrusher"] .volume-dial').addEventListener('input', (e) => { bitcrusherGain.gain.value = parseFloat(e.target.value); });


    // --- GÖRSELLEŞTİRİCİ ÇİZİM DÖNGÜSÜ ---
    const canvas = document.getElementById('analyzer-canvas');
    const ctx = canvas.getContext('2d');
    
    function resizeCanvas() {
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function draw() {
        requestAnimationFrame(draw);

        // Analizörden dalga formunu al
        const buffer = analyzer.getValue();
        const width = canvas.width;
        const height = canvas.height;
        
        ctx.clearRect(0, 0, width, height);

        // Temaya göre çizim rengini al
        const theme = document.body.getAttribute('data-theme');
        let lineColor = (theme === 'vibrant' ? '#ff00ff' : '#00bcd4'); // Canlı veya Aqua

        ctx.lineWidth = 2;
        ctx.strokeStyle = lineColor;
        ctx.beginPath();
        
        const sliceWidth = width * 1.0 / buffer.length;
        let x = 0;

        for(let i = 0; i < buffer.length; i++) {
            const v = buffer[i];
            const y = height/2 + v * height/2 * 0.9; // Yüksekliği normalize et

            if(i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }

            x += sliceWidth;
        }

        ctx.lineTo(width, height/2);
        ctx.stroke();
    }
    draw();


    // --- YAN PANEL, TEMA VE MODAL KONTROLÜ ---

    const settingsModal = document.getElementById('settings-modal');
    const infoModal = document.getElementById('info-modal');
    const sidePanel = document.getElementById('side-panel');

    // Yan Panel Kontrolü
    document.getElementById('open-panel').addEventListener('click', () => {
        sidePanel.classList.add('open');
    });
    document.getElementById('close-panel').addEventListener('click', () => {
        sidePanel.classList.remove('open');
    });
    
    // Ayarlar/Bilgi Modalları
    document.getElementById('settings-btn').addEventListener('click', () => settingsModal.style.display = 'flex');
    document.getElementById('close-settings').addEventListener('click', () => settingsModal.style.display = 'none');
    
    document.getElementById('info-btn').addEventListener('click', () => infoModal.style.display = 'flex');
    document.getElementById('close-info').addEventListener('click', () => infoModal.style.display = 'none');

    // Tema Değiştirme
    document.getElementById('theme-select').addEventListener('change', (e) => {
        document.body.setAttribute('data-theme', e.target.value);
    });

    // --- YENİ: SPACE TUŞU İLE DURDURMA İŞLEVİ ---

window.addEventListener('keydown', (e) => {
    // Sadece Space tuşuna basıldığında ve tuş kilidi yoksa çalışsın
    if (e.code === 'Space' && !e.repeat) {
        e.preventDefault(); // Tarayıcının varsayılan space işlevini (sayfayı kaydırma) engelle
        
        // 1. Tüm aktif notaları sustur
        if (currentSynth && currentSynth.releaseAll) {
            currentSynth.releaseAll();
        }
        
        // 2. Arpeggiator'ı ve Tone.js Transport'u durdur
        if (arpeggiator) {
            arpeggiator.stop();
        }
        Tone.Transport.stop();
        
        // 3. Klavye Olayları için tutulan notaları temizle
        playingNotes.clear();

        // 4. Görsel geribildirim (Piyanodaki aktif tuşları temizle)
        document.querySelectorAll('.key.active').forEach(key => {
            key.classList.remove('active');
        });
        
        // Opsiyonel: Kontrol panelinde görsel bir geribildirim verebilirsiniz
        console.log("SYNTH Durduruldu: Spacebar Pressed");
    }
});

// --- BİTTİ ---
}