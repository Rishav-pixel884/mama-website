/**
 * @author rishav kumar sah <rishav97081@gmail.com>
 */


// remove global click handler to prevent unintended audio start
// playback is now controlled solely via the sound toggle button.
/*
$(document).on('click', function(e){
    // ignore clicks on the sound-toggle button (it has its own handler)
    if (e.target.closest && e.target.closest('#sound-toggle')) return;

    var audio = document.getElementById("my_audio");
    // only enable playback once if it's currently off
    if (!soundEnabled) {
        audio.muted = false;
        audio.play();
        soundEnabled = true;
        document.getElementById('sound-toggle').textContent = '🔊';
    }
    console.log('Shaadi me zaroor aana');
});
*/

function pauseAudio(e) { 
    e.stopPropagation();
    document.getElementById("my_audio").pause();
    console.log('Shaadi me pakka aana');
}
// note: pauseAudio is unused in current markup but kept for potential use; it
// no longer conflicts with global click handling since the listener was removed.

// Set the date we're counting down to (change here)
var countDownDate = new Date("March 11, 2026 00:00:00").getTime();

// sound and mode state
var tickAudio = new Audio('./assets/mp3/tick.mp3'); // drop your own tick sound here
var soundEnabled = false;
var darkMode = false;

// helper: leading zero
function pad(n) { return n < 10 ? '0' + n : n; }

// build card markup
function buildCard(unit, label) {
    return "<div class='card " + unit + "'>" +
            "<svg class='ring' viewBox='0 0 100 100'>" +
            "<circle class='ring-bg' cx='50' cy='50' r='45'></circle>" +
            "<circle class='ring-progress' cx='50' cy='50' r='45'></circle>" +
            "</svg>" +
            "<div class='number'>00</div>" +
            "<div class='label'>" + label + "</div>" +
           "</div>";
}

// initialize countdown container with cards
function initCountdown() {
    var container = document.getElementById('time');
    container.innerHTML = buildCard('days','Days') + buildCard('hours','Hours') + buildCard('minutes','Minutes') + buildCard('seconds','Seconds');
}

// update a single card
function setCard(unit, value, pct) {
    var card = document.querySelector('.card.' + unit);
    if (!card) return;
    var num = card.querySelector('.number');
    if (num.textContent !== pad(value)) {
        num.textContent = pad(value);
        card.classList.add('pop');
        // micro interactions for all units (days, hours, minutes, seconds)
        if (['days','hours','minutes','seconds'].includes(unit)) {
            card.classList.add('bounce','glow','ring-expand');
            setTimeout(function(){
                card.classList.remove('bounce','glow','ring-expand');
            }, 600);
        }
        setTimeout(function(){ card.classList.remove('pop'); }, 400);
        // play tick sound on every value change for extra beep
        if (soundEnabled) {
            tickAudio.currentTime = 0;
            tickAudio.play().catch(function(){});
        }
    }
    var progress = card.querySelector('.ring-progress');
    if (progress) {
        var circumference = 2 * Math.PI * 45;
        var offset = circumference * (1 - pct);
        progress.style.strokeDashoffset = offset;
    }
}

// main update function
function updateTimer() {
    var now = Date.now();
    var distance = countDownDate - now;
    if (distance < 0) {
        clearInterval(timerInterval);
        triggerCelebration();
        return;
    }
    var days = Math.floor(distance / (1000*60*60*24));
    var hours = Math.floor((distance % (1000*60*60*24)) / (1000*60*60));
    var minutes = Math.floor((distance % (1000*60*60)) / (1000*60));
    var seconds = Math.floor((distance % (1000*60)) / 1000);

    setCard('days', days, (days % 365) / 365);
    setCard('hours', hours, hours / 24);
    setCard('minutes', minutes, minutes / 60);
    setCard('seconds', seconds, seconds / 60);

    // force a glow on all units every second for consistent animations
    ['days','hours','minutes','seconds'].forEach(function(u){
        var c = document.querySelector('.card.'+u);
        if (c) {
            c.classList.add('glow');
            setTimeout(function(){ c.classList.remove('glow'); }, 600);
        }
    });

    if (soundEnabled) tickAudio.play();
}

// celebration effect
function triggerCelebration() {
    // apply celebration classes to wrapper and heading
    var wrapper = document.querySelector('.countdown-wrapper');
    var heading = document.querySelector('.countdown-heading');
    var countdown = document.querySelector('.countdown');
    var controls = document.querySelector('.controls');
    
    if (wrapper) wrapper.classList.add('celebration');
    if (heading) heading.classList.add('celebration');
    if (countdown) countdown.classList.add('celebration');
    if (controls) controls.style.display = 'none';
    
    // morph heading text
    if (heading) {
        // hide underline
        var underline = heading.querySelector('.underline');
        if (underline) underline.style.display = 'none';
        heading.textContent = '🎉 The Celebration Begins! 🎉';
    }
    
    // burst gold confetti
    for (var i = 0; i < 120; i++) {
        createGoldConfetti();
    }
}

function createGoldConfetti() {
    var c = document.createElement('div');
    c.className = 'confetti confetti-gold';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.animation = 'confetti-fall ' + (3 + Math.random() * 2) + 's linear forwards';
    document.body.appendChild(c);
    setTimeout(function() { c.remove(); }, 5000);
}

// sound toggle
function toggleSound() {
    soundEnabled = !soundEnabled;
    var btn = document.getElementById('sound-toggle');
    btn.textContent = soundEnabled ? '🔊' : '🔇';
    var audio = document.getElementById("my_audio");
    if (audio) {
        audio.muted = !soundEnabled;
        if (soundEnabled && audio.paused) audio.play();
    }
}

// mode toggle
function toggleMode() {
    darkMode = !darkMode;
    document.body.classList.toggle('dark', darkMode);
    document.getElementById('mode-toggle').textContent = darkMode ? '☀️' : '🌙';
}

// sparkles background generator
function makeSparkles(count) {
    var container = document.querySelector('.sparkles');
    for (var i=0;i<count;i++) {
        var s = document.createElement('span');
        s.className = 'sparkle';
        s.style.left = Math.random()*100 + '%';
        s.style.animationDuration = 3+Math.random()*2+'s';
        container.appendChild(s);
    }
}

// initialize everything on load
document.addEventListener('DOMContentLoaded', function(){
    initCountdown();
    makeSparkles(50);
    document.getElementById('sound-toggle').addEventListener('click', toggleSound);
    document.getElementById('mode-toggle').addEventListener('click', toggleMode);

    // initialize dark mode from system
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        toggleMode();
    }

    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);

    // parallax background on scroll
    window.addEventListener('scroll', function() {
        var bg = document.querySelector('.video-background');
        if (bg) {
            bg.style.transform = 'translateY(' + (window.scrollY * 0.2) + 'px)';
        }
    });
});

// being a bit cool :p  
var styles = [
    'background: linear-gradient(#D33106, #571402)'
    , 'border: 4px solid #3E0E02'
    , 'color: white'
    , 'display: block'
    , 'text-shadow: 0 2px 0 rgba(0, 0, 0, 0.3)'
    , 'box-shadow: 0 2px 0 rgba(255, 255, 255, 0.4) inset, 0 5px 3px -5px rgba(0, 0, 0, 0.5), 0 -13px 5px -10px rgba(255, 255, 255, 0.4) inset'
    , 'line-height: 40px'
    , 'text-align: center'
    , 'font-weight: bold'
    , 'font-size: 32px'
].join(';');

var styles1 = [
    'color: #FF6C37'
    , 'display: block'
    , 'text-shadow: 0 2px 0 rgba(0, 0, 0, 1)'
    , 'line-height: 40px'
    , 'font-weight: bold'
    , 'font-size: 32px'
].join(';');

var styles2 = [
    'color: teal'
    , 'display: block'
    , 'text-shadow: 0 2px 0 rgba(0, 0, 0, 1)'
    , 'line-height: 40px'
    , 'font-weight: bold'
    , 'font-size: 32px'
].join(';');

console.log('\n\n%c SAVE THE DATE: 11th March, 2026', styles);

console.log('%cYour presence is requested!%c\n\nRegards: prameshwar sah', styles1, styles2);

console.log(`%c शादी में जलूल जलूल आना होगा \n\n`, 'color: yellow; background:tomato; font-size: 24pt; font-weight: bold')

