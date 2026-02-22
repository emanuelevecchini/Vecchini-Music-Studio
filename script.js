// Database VHarmony basato sugli intervalli (semitoni dalla tonica)
const vHarmonyRules = {
    // --- REGOLE BASE ---
    "0-3": "Melancholy: La vibrazione dell'anima nel sistema Vecchini.",
    "0-4-7": "Sicurezza: La stabilità del sistema VHarmony.",

    // --- PROGRESSIONE VECCHINI (Mappatura Intervallare) ---
    "0-4-9": "Progressione Vecchini: Passaggio 1, 5 o 13 (primo minore rivoltato)",
    "0-2-6-9": "Progressione Vecchini: Passaggio 2, 6 o 8 (dominante del primo)",
    "0-5-8": "Progressione Vecchini: Passaggio 3 o 7 (primo minore rivoltato)",
    "0-3-5-9": "Progressione Vecchini: Passaggio 4 (dominante secondaria)",
    "0-5-9": "Progressione Vecchini: Passaggio 9 (passaggio sul IV minore)",
    "0-7-10-16": "Progressione Vecchini: Passaggio 10 (quinto del quarto)",
    "0-7-9-15": "Progressione Vecchini: Passaggio 11 (settima del relativo maggiore del primo)",
    "0-5-9-12": "Progressione Vecchini: Passaggio 12 (preparazione del quinto del quinto)"
};

    
// Mappa dei valori delle note per calcolare le distanze
const noteValues = {
    "DO": 0, "REb": 1, "RE": 2, "MIb": 3, "MI": 4, "FA": 5, "SOLb": 6, "SOL": 7, "LAb": 8, "LA": 9, "SIb": 10, "SI": 11,
    "DO2": 12, "REb2": 13, "RE2": 14, "MIb2": 15, "MI2": 16, "FA2": 17, "SOLb2": 18, "SOL2": 19, "LAb2": 20, "LA2": 21, "SIb2": 22, "SI2": 23,
    "DO3": 24 // Questo sarebbe il tuo DO5 finale
};
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

let selectedNotes = [];

function playNote(noteName) {
    // Sblocca l'audio
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    if (selectedNotes.includes(noteName)) {
        selectedNotes = selectedNotes.filter(n => n !== noteName);
    } else {
        selectedNotes.push(noteName);
        const notaValore = noteValues[noteName];
        suonaFrequenza(notaValore);
    }

    // Aggiorna l'interfaccia
    document.getElementById('chord-name').innerText = "Note: " + selectedNotes.join(", ");

    if (selectedNotes.length >= 2) {
        analizzaAccordo();
    } else {
        document.getElementById('v-message').innerText = "Suona almeno due note...";
    }
}
// Funzione tecnica per generare l'onda sonora
function suonaFrequenza(semitoni) {
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    // Calcola la frequenza partendo dal LA (440Hz)
    // Formula: f = 440 * 2^((n-9)/12)
    const frequenza = 261.63 * Math.pow(2, semitoni / 12); 

    oscillator.type = 'triangle'; // Suono dolce, simile a un piano elettrico
    oscillator.frequency.setValueAtTime(frequenza, audioCtx.currentTime);
    
    gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 1);
}

function analizzaAccordo() {
    // 1. Convertiamo i nomi delle note in numeri
    let values = selectedNotes.map(n => noteValues[n]);
    
    // 2. Ordiniamo i numeri dal più basso al più alto
    values.sort((a, b) => a - b);
    
    // 3. Calcoliamo la distanza di ogni nota dalla prima (la Tonica)
    let root = values[0];
    let intervals = values.map(v => v - root);
    
    // 4. Creiamo la "chiave" per il database (es: "0-4-7")
    let intervalKey = intervals.join("-");

    // 5. Cerchiamo nel database
    if (vHarmonyRules[intervalKey]) {
        document.getElementById('v-message').innerText = "✨ " + vHarmonyRules[intervalKey];
        document.getElementById('v-message').style.color = "#f1c40f";
    } else {
        document.getElementById('v-message').innerText = "Accordo non censito nel sistema VHarmony.";
        document.getElementById('v-message').style.color = "white";
    }
}

function changeStyle(tema) {
    // Cambia lo sfondo (assicurati che l'id sia 'main-bg' con il trattino)
    const bg = document.getElementById('main-bg');
    if (bg) bg.className = 'bg-' + tema;

    // Se clicchiamo Reset, svuotiamo la memoria delle note
    if (tema === 'default') {
        selectedNotes = []; // Svuota l'array delle note premute
        document.getElementById('chord-name').innerText = "Suona qualcosa...";
        document.getElementById('v-message').innerText = "In attesa di armonia ufficiale o personale.";
        document.getElementById('v-message').style.color = "white";
    }
}
function navigateTo(pageId) {
    // 1. Seleziona tutte le pagine dell'app
    const pages = document.querySelectorAll('.app-page');
    
    // 2. Nascondile tutte
    pages.forEach(page => {
        page.style.display = 'none';
    });

    // 3. Mostra solo quella richiesta
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.style.display = 'block';
    }
}
function saveCurrentChord() {
    const chordName = document.getElementById('chord-name').innerText;
    const vMessage = document.getElementById('v-message').innerText;

    if (selectedNotes.length < 2) {
        alert("Suona almeno due note prima di salvare!");
        return;
    }

    // Crea l'elemento da aggiungere al database
    const container = document.querySelector('.db-container');
    const newEntry = document.createElement('div');
    newEntry.className = 'regola-item';
    newEntry.innerHTML = `
        <h3>${chordName}</h3>
        <p>${vMessage}</p>
        <hr style="border: 0.5px solid rgba(255,255,255,0.1)">
    `;

    // Lo aggiunge in cima alla lista
    container.appendChild(newEntry);
    
    alert("Accordo salvato nell'Archivio VHarmony!");
}
