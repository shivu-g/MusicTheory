// Fret & Key glossary: plain-word meanings of guitar and theory terms, each linked to the tool or chapter that shows it.
(function(){
'use strict';
const C=n=>['Chapter '+n,'chapter-'+n+'.html'];
const T=[
['Accidental','A sharp (♯), flat (♭) or natural (♮) sign that raises, lowers or cancels a change to a note.',[['Reading sheet music','sheetmusic.html'],['Note reader','notereader.html']]],
['Action','How high the strings sit above the frets. Low action is easier to press; too low and the strings buzz.',[]],
['Add9 chord','A major or minor chord with the 9th (the 2nd an octave up) added on top, and no 7th. Cadd9 is C, E, G, D.',[['Chord finder','chord-finder.html?chord=Cadd9'],C(4)]],
['Arpeggio','The notes of a chord played one at a time instead of together.',[['Arpeggio library','arpeggios.html'],['Fingerpicking patterns','pick.html']]],
['Bar (measure)','A short, equal slice of music marked off by lines. In 4/4 each bar holds four beats.',[['Rhythm reader','rhythm.html'],C(2)]],
['Barre chord','A chord where one finger presses several strings across the same fret. It lets one shape move to any key.',[['Chord finder','chord-finder.html?chord=F'],['Chord quiz','chordquiz.html?lvl=3'],C(4)]],
['Bend','Pushing a string sideways while fretting it so the note rises in pitch. In tab, 7b9 means bend fret 7 up to the sound of fret 9.',[['Guitar licks','licks.html'],['Tab player','tab.html']]],
['Blue note','The ♭5 added to the minor pentatonic to make the blues scale. In A it is E♭.',[['12-bar blues','blues.html'],C(6)]],
['Borrowed chord','A chord taken from the parallel key, such as ♭VI or iv from C minor used in C major.',[C(9)]],
['Box (position)','A group of scale notes you can play without moving your hand far, usually across four or five frets.',[['Scale finder','scale-finder.html?notes=0-3-5-7-10&home=0&pos=1'],['Scale sequences','seq.html'],C(6)]],
['BPM','Beats per minute: how fast the beat goes. 60 bpm is one beat a second.',[['Metronome (top of every page)','index.html']]],
['CAGED system','A way to see the neck as five open chord shapes (C, A, G, E, D) that link up the neck for any chord.',[['Chord finder','chord-finder.html'],C(4)]],
['Capo','A clamp across all strings at one fret. It raises every open string so the same shapes sound in a higher key.',[['Transposer and capo','transposer.html'],['Song sheet','songsheet.html']]],
['Chord','Three or more notes sounding together. Most guitar chords are built from a root, a 3rd and a 5th.',[['Chord finder','chord-finder.html'],C(3)]],
['Chord tone','A note that belongs to the chord being played right now. Landing on one makes a solo sound right over that chord.',[['Progression player','jam.html'],C(12)]],
['Circle of fifths','A ring of all 12 keys, each a 5th from the next. Keys side by side share almost all their notes.',[['Circle of fifths','circle-of-fifths.html'],C(5)]],
['Diatonic','Belonging to the key. In C major the diatonic notes are C D E F G A B.',[['Scale harmonizer','scale-harmonizer.html'],C(3)]],
['Diminished chord','A chord of root, minor 3rd and diminished (flat) 5th. Tense, and pulls toward the next chord.',[['Triads up the neck','triads.html'],C(3)]],
['Dominant 7th','A major chord with a minor 7th added, like G7 (G B D F). It pulls strongly back to the home chord.',[['Chord finder','chord-finder.html?chord=G7'],C(8)]],
['Double stop','Two notes played together on neighbouring strings, often in blues and rock licks.',[['Guitar licks','licks.html?l=2']]],
['Drop D','Tuning the low E string down a whole step to D, for a heavier sound and one-finger power chords.',[['Alternate tunings','tunings.html'],['Tuner','tuner.html']]],
['Drone','One note, or a note and its 5th, held under the music. Playing over a drone makes each scale step easy to hear.',[['Drone and modes','drone.html']]],
['Ear training','Practice at naming or playing what you hear: intervals, chords, scale degrees and melodies.',[['Ear trainer','ear-trainer.html'],['Play it back','echo.html'],C(7)]],
['Fingerpicking','Plucking strings with the thumb and fingers instead of a pick. Letters p i m a name the thumb and fingers.',[['Fingerpicking patterns','pick.html']]],
['Fret','The metal strips on the neck, and the spaces between them. Each fret raises a note by one half step.',[['Fretboard notes','fretboard.html'],C(1)]],
['Hammer-on','Sounding a higher note by bringing a finger down hard on the string without picking again. Written h in tab.',[['Tab player','tab.html'],['Guitar licks','licks.html']]],
['Half step (semitone)','The smallest step in Western music: one fret on the guitar.',[['Interval shapes','intervals.html'],C(1)]],
['Harmonize','To build a chord on each note of a scale using only notes from that scale.',[['Scale harmonizer','scale-harmonizer.html'],C(3)]],
['Interval','The distance between two notes, such as a 3rd or a 5th.',[['Interval shapes','intervals.html'],['Ear trainer','ear-trainer.html'],C(1)]],
['Inversion','A chord with a note other than the root at the bottom. C/E is C major with E in the bass.',[['Triads up the neck','triads.html'],C(4)]],
['Key','The home note and scale a song is built on, such as G major or A minor.',[['Circle of fifths','circle-of-fifths.html'],C(3)]],
['Key signature','The sharps or flats at the start of each line of sheet music, telling you the key.',[['Reading sheet music','sheetmusic.html']]],
['Lick','A short, reusable melodic phrase you can drop into a solo.',[['Guitar licks','licks.html']]],
['Major scale','The do-re-mi scale: whole, whole, half, whole, whole, whole, half steps.',[['Scale finder','scale-finder.html'],C(3)]],
['Minor pentatonic','A five-note scale (1 ♭3 4 5 ♭7) used in most rock and blues solos.',[['Scale finder','scale-finder.html?notes=0-3-5-7-10&home=0&pos=1'],C(6)]],
['Mode','A scale played from a different starting note of the major scale, such as Dorian (from the 2nd) or Mixolydian (from the 5th).',[['Drone and modes','drone.html'],C(10)]],
['Muting','Stopping strings from ringing, with the picking hand (palm muting) or by lightly touching them with the fretting hand.',[['Strumming patterns','strum.html']]],
['Natural minor','The minor scale from the 6th note of a major scale: 1 2 ♭3 4 5 ♭6 ♭7.',[['Scale finder','scale-finder.html'],C(3)]],
['Octave','The same note name, twice or half the pitch. Fret 12 is an octave above the open string.',[['Interval shapes','intervals.html?iv=12'],C(1)]],
['Open chord','A chord near the nut that lets some strings ring open, like E, A, D, G and C.',[['Chord finder','chord-finder.html'],['Chord quiz','chordquiz.html']]],
['Power chord','Just the root and 5th (often with the octave), written like E5. Neither major nor minor.',[['Chord finder','chord-finder.html?chord=E5']]],
['Progression','A series of chords in order, such as I–IV–V or I–V–vi–IV.',[['Progression player','jam.html'],C(5)]],
['Pull-off','Sounding a lower note by flicking a fretting finger off the string. Written p in tab.',[['Tab player','tab.html']]],
['Relative minor','The minor key that shares a key signature with a major key. A minor is the relative minor of C major.',[['Circle of fifths','circle-of-fifths.html'],C(3)]],
['Rest','A silent beat or part of a beat, written as a symbol on the staff.',[['Rhythm reader','rhythm.html'],['Reading sheet music','sheetmusic.html']]],
['Riff','A repeated musical figure that a song is built around.',[['12-bar blues','blues.html']]],
['Roman numerals','Numbers for chords by their place in the key. Uppercase is major (IV), lowercase is minor (vi).',[['Scale harmonizer','scale-harmonizer.html'],C(5)]],
['Root','The note a chord or scale is named after.',[['Chord finder','chord-finder.html'],C(3)]],
['Scale degree','A note\'s number within its scale: 1 is home, 5 is the fifth note, and so on.',[['Ear trainer','ear-trainer.html'],C(3)]],
['Seventh chord','A triad with a 7th added. The main kinds are maj7, 7 (dominant), m7 and m7♭5.',[['Chord finder','chord-finder.html?chord=Cmaj7'],C(8)]],
['Shuffle','A swung rhythm where each beat splits long-short, like a heartbeat. The usual feel for blues.',[['12-bar blues','blues.html']]],
['Slide','Moving a fretting finger along the string to a new fret while it keeps sounding. Written / or \\ in tab.',[['Tab player','tab.html']]],
['Staff','The five lines that standard notation is written on.',[['Reading sheet music','sheetmusic.html'],['Note reader','notereader.html']]],
['Strumming pattern','The order of down and up strums in a bar.',[['Strumming patterns','strum.html'],C(2)]],
['Substitution','Using a different chord with a similar job in place of the expected one.',[C(9)]],
['Sus chord','A chord with the 3rd replaced by the 2nd (sus2) or the 4th (sus4). Open sounding, neither major nor minor.',[['Chord finder','chord-finder.html?chord=Dsus4'],C(4)]],
['Syncopation','Putting accents off the beat, so the rhythm pushes against the pulse.',[['Rhythm reader','rhythm.html?lvl=3'],C(2)]],
['Tab','Guitar notation with six lines for the strings and numbers for the frets.',[['Tab player','tab.html']]],
['Tempo','How fast the music goes, usually given in bpm.',[['Metronome (top of every page)','index.html']]],
['Time signature','Two numbers at the start of the music. The top is beats per bar, the bottom is the note that gets one beat.',[['Rhythm reader','rhythm.html'],C(2)]],
['Transpose','Move a song to a different key, keeping the same chord relationships.',[['Transposer and capo','transposer.html'],['Song sheet','songsheet.html']]],
['Triad','A three-note chord: root, 3rd and 5th.',[['Triads up the neck','triads.html'],C(3)]],
['Triplet','Three equal notes in the space of two. Counted 1 and a.',[['Rhythm reader','rhythm.html?lvl=3'],['Scale sequences','seq.html']]],
['Turnaround','A short chord or lick passage at the end of a progression that leads back to the start.',[['12-bar blues','blues.html'],['Guitar licks','licks.html?l=8']]],
['Twelve-bar blues','A 12-bar chord pattern using I, IV and V, the base of most blues and early rock.',[['12-bar blues','blues.html'],C(6)]],
['Vibrato','A small, steady wobble in pitch made by shaking a bent or fretted note. Written ~ in tab.',[['Guitar licks','licks.html']]],
['Voice leading','Moving each note of one chord to the nearest note of the next, so changes sound smooth.',[C(8)]],
['Voicing','Which notes of a chord you play, and in what order from low to high.',[['Chord finder','chord-finder.html'],C(8)]],
['Whole step (tone)','Two half steps: two frets on the guitar.',[['Interval shapes','intervals.html'],C(1)]]
];
const list=$('glList'),q=$('glQ'),jump=$('glJump'),none=$('glNone'),count=$('glCount');
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slug=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function render(){const w=fold(q.value.trim());let n=0,last='',html='';const letters=new Set();
 T.forEach(([t,d,ls])=>{if(w&&!fold(t+' '+d).includes(w))return;n++;const L=t[0].toUpperCase();letters.add(L);
  if(L!==last){html+=`<h2 class="glL" id="gl-${L}">${L}</h2>`;last=L}
  html+=`<div class="glItem" id="${slug(t)}"><dt>${esc(t)}</dt><dd><p>${esc(d)}</p>${ls.length?'<p class="glSee">'+ls.map(([a,h])=>`<a href="${h}">${esc(a)}</a>`).join('')+'</p>':''}</dd></div>`});
 list.innerHTML=html;none.hidden=n>0;count.textContent=w?(n===1?'1 term matches.':n+' terms match.'):T.length+' terms.';
 jump.innerHTML=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(L=>letters.has(L)?`<a href="#gl-${L}">${L}</a>`:`<span aria-hidden="true">${L}</span>`).join('');
}
q.addEventListener('input',render);
const init=new URLSearchParams(location.search).get('q');if(init)q.value=init.slice(0,40);
render();
if(location.hash){const el=document.getElementById(location.hash.slice(1));if(el){el.classList.add('glHit');el.scrollIntoView({block:'center'})}}
})();
