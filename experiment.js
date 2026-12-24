// jsPsych init, progress bar
const jsPsych = initJsPsych({ show_progress_bar: true });

const vowels = ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü'];
const conditions = ['intact', 'silent_centre', 'centre_only'];
const timeline = [];


timeline.push({
  type: jsPsychHtmlButtonResponse,

  // DISCLAIMER: Almost all of the plain text (<p>) below had been FORMATED by AI to fit neatly to the screen,
  // BUT all had been written by me.
  // Writing lengthy text here can lead to clutter and long lines quite quickly,
  // and I made a lot of changes to these texts along the way.
  stimulus: `
    <h2>About this experiment</h2>

    <p>
      This is an experiment designed by Ali Çağan Kaya
      as a part of the coursework for 
      Ethics and Experimental Design (SL9AE085)
      at Université Paris Cité.
    </p>

    <p>
      The aim of this experiment is to adapt the CVC
      vowel identification paradigm proposed by
      Jenkins, Strange, and Edman (1983) to Turkish
      in order to better understand the role of dynamic
      acoustic information in vowel perception in the language.
    </p>

    <p>
      The experiment uses three conditions:
      <strong>intact CVC</strong>, in which the
      entire signal is preserved;
      <strong>silent-centre CVC</strong>, in which
      the central 50% is replaced with silence; and
      <strong>centre-only vowels</strong>, in which
      only the central 50% of the CVC is preserved.
    </p>

    <p>
        The stimuli consists of my
        own voice recordings and were manipulated using Audacity.
         Participants will listen to the stimuli
        and identify which of the eight Turkish
        vowels they hear in each condition.
    </p>
    
  `,

  choices: ['Continue']
});


// Removed "synthetic" since not anymore
timeline.push({
  type: jsPsychHtmlButtonResponse,

  stimulus: `
    <h2>Experimental Design</h2>

    <p>
      <strong>Research question:</strong>
      How does the availability of different temporal portions
      of a vowel affect its perception in Turkish?
    </p>

    <p>
      <strong>Design and participants:</strong>
      This is a within-participant identification task
      intended for native Turkish speakers. The design consists of
      24 experimental trials (8 vowels × 3 conditions)
      as well as 3 practice trials.
    </p>

    <p>
      <strong>Variables:</strong>
      The independent variable is the acoustic conditions.
      The dependent variables are identification <strong>accuracy</strong>
      and <strong>response time</strong>. External variables include
      background noise, listening equipment,
      individual differences, etc.
    </p>

    <p>
      <strong>Controls:</strong>
      All stimuli are derived from the same
      vowels, and their presentation order is
      <strong>randomised</strong>. In addition,
      the audio playing time is subtracted from the RT. (This was particularly
      hard to figure out.) I also made the order of the practice trials the same
      in order to see which participants paid attention.
    </p>
    
    <p>
      <strong>Limitations and future work:</strong>
      Further testing with
      native speakers and more controlled listening
      environments with other syllable structures like VCV or CVCV could be beneficial/interesting.
    </p>
    
        <p>
      <strong>This is a mock experiment, 
      no data is collected on the server.
      At the end of the experiment, you may
      download your data as a CSV file.</strong>
    </p>
  `,

  choices: ['Continue']
});


timeline.push({
  type: jsPsychHtmlButtonResponse,

  stimulus: `
    <h2>Stimulus Conditions</h2>

    <p>
      The experiment uses three versions of each vowel:
    </p>

    <h3>1. Normal (Intact)</h3>
    <img src="images/normal.png"
         alt="Normal CVC waveform"
         class="stimulus-image">

    <h3>2. Silent-centre</h3>
    <img src="images/silent-centre.png"
         alt="Silent-centre CVC waveform"
         class="stimulus-image">

    <h3>3. Centre-only</h3>
    <img src="images/centre-only.png"
         alt="Centre-only vowel waveform"
         class="stimulus-image">

  `,

  choices: ['Continue']
});



let participantCode = '';

// One stimulus per condition
const stimuli = [];

const suffixes = {
  intact: '_int',
  silent_centre: '_sil',
  centre_only: '_cen'
};

for (let i = 0; i < vowels.length; i++) {
  for (const condition of conditions) {
    const number = String(i + 1).padStart(2, '0');

    stimuli.push({
      vowel: vowels[i],
      condition: condition,
      file: `new_audio/${number}${suffixes[condition]}.wav`
    });
  }
}


// Load recordings
timeline.push({
  type: jsPsychPreload,
  audio: stimuli.map(item => item.file),
  continue_after_error: false
});

// Part. code
// DISCLAIMER: This part, as I stated in the video, has been copied from another homework I did during my Bachelor's.
timeline.push({
  type: jsPsychSurveyText,
  preamble: '<h2>Turkish Vowel Identification</h2>',
  questions: [
    {
      prompt: 'Participant code:',
      name: 'participant',
      required: true
    }
  ],
  on_finish: function(data) {
    participantCode = data.response.participant.trim()
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40) || 'anonymous';

    jsPsych.data.addProperties({
      participant_code: participantCode
    });
  }
});

// Instruction text
timeline.push({
  type: jsPsychHtmlButtonResponse,
  stimulus: `
    <h2>Instructions</h2>
    <p>You will hear one Turkish vowel at a time.</p>
    <p>Select the letter you hear: a, e, ı, i, o, ö, u, or ü.</p>
    <p>Turkish has one-to-one vowel correspondence. :)</p>
    <p>You can click a button or press a number from 1 to 8.</p>
    <p>Press Space to replay a sound.</p>
    <p>First, please try three practice trials.</p>
  `,
  choices: ['Begin practice']
});



// Trial
function makeTrial(item, phase, number, total) {
  let replayCount = 0;
  let responseMethod = 'mouse';
  let keyHandler;
  let startKey;
  let player;
  let replayStart = null;
  let replayTime = 0;

  // Start with button or Space
  const startSound = {
    type: jsPsychHtmlButtonResponse,

    stimulus: `
      <p>${phase === 'practice' ? 'Practice' : 'Main experiment'}:
         ${number} / ${total}</p>
      <h3>Ready to listen?</h3>
      <p>Click the button or press <strong>Space bar</strong>.</p>
    `,

    choices: ['Play sound'],

    on_load: function() {
      startKey = event => {
        if (event.code === 'Space' && !event.repeat) {
          event.preventDefault();

          document.querySelector(
              '#jspsych-html-button-response-btngroup [data-choice="0"]'
          ).click();
        }
      };

      window.addEventListener('keydown', startKey);
    },
    on_finish: function() {
      window.removeEventListener('keydown', startKey);
    }
  };

  // Play the sound before starting the timer
  const listen = {
    type: jsPsychAudioButtonResponse,

    stimulus: item.file,
    choices: [],
    button_layout: 'flex',

    prompt: '<h3>Listen carefully...</h3>',

    // This does not let the participant to misclick or early click
    response_allowed_while_playing: false,
    trial_ends_after_audio: true
  };

  // Response timer starts after the audio
  const identification = {
    type: jsPsychHtmlButtonResponse,

    stimulus: `
      <p>${phase === 'practice' ? 'Practice' : 'Main experiment'}:
         ${number} / ${total}</p>
      <h3>Which vowel did you hear?</h3>
      <p>Number keys 1–8 correspond to the buttons below.</p>
    `,

    choices: vowels,

    // Grid layout fro buttons
    button_layout: 'grid',
    grid_columns: 4,
    grid_rows: 2,

    prompt: `
      <button id="replay-button" type="button">
        Replay sound (Space)
      </button>
    `,

    // Information stored with this trial
    data: {
      task: 'identification',
      phase: phase,
      target_vowel: item.vowel,
      condition: item.condition,
      stimulus_file: item.file
    },

    on_load: function() {
      // Reply function
      player = new Audio(item.file);

      const buttons = document.querySelectorAll(
        '#jspsych-html-button-response-btngroup [data-choice]'
      );

      const replay = () => {
        if (replayStart !== null) return;

        replayStart = performance.now();

        buttons.forEach(button => button.disabled = true);

        player.currentTime = 0;
        player.play().then(() => {
          //Replay count ++
          replayCount++;
        }).catch(err => {
          console.error('Replay failed:', err);
          replayStart = null;
          buttons.forEach(button => button.disabled = false);
        });
      };

      // Record replay time, replay time should not be included in the rt
      player.addEventListener('ended', () => {
        if (replayStart !== null) {
          replayTime += performance.now() - replayStart;
          replayStart = null;
        }

        buttons.forEach(button => button.disabled = false);
      });

      document.getElementById('replay-button')
        .addEventListener('click', replay);

      // Shortcuts
      keyHandler = event => {
        if (event.repeat ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey) return;

        if (event.code === 'Space') {
          event.preventDefault();
          replay();
        }
        // key shortcut 1-8, the order of the vowels are well established in Turkish as a, e, ı, i, o, ö ,u, ü
        else if (/^[1-8]$/.test(event.key)) {
          const index = Number(event.key) - 1;

          const button = document.querySelector(
            `#jspsych-html-button-response-btngroup [data-choice="${index}"]`
          );

          // Ignore key presses before trial time begins, bugs
          if (button && !button.disabled) {
            event.preventDefault();
            responseMethod = 'keyboard';
            button.click();
          }
        }
      };

      window.addEventListener('keydown', keyHandler);
    },

    on_finish: function(data) {
      // Remove shortcuts
      window.removeEventListener('keydown', keyHandler);

      if (player) player.pause();

      // Attach vowel to response
      data.response_vowel = vowels[data.response];

      // Accuracy
      data.correct = data.response_vowel === item.vowel;

      // Reply count, method (shortcut, normal)
      data.replay_count = replayCount;
      data.response_method = responseMethod;

      // RT without the time spent replaying
      data.replay_time_ms = Math.round(replayTime);
      data.rt_decision = Math.max(
        0,
        Math.round(data.rt - replayTime)
      );
    },
// The white square could be something else
    post_trial_gap: 250
  };

  // Play, listen, respond
  return {
    timeline: [startSound, listen, identification]
  };
}

// PRACTICE
// Three normal vowels
const practice = stimuli.filter(item =>
  item.condition === 'intact' &&
  ['a', 'i', 'u'].includes(item.vowel)
);

practice.forEach((item, i) => {
  timeline.push(makeTrial(item, 'practice', i + 1, practice.length));
});

// Intermission
timeline.push({
  type: jsPsychHtmlButtonResponse,
  stimulus: `
    <h2>Practice complete</h2>
    <p>The experiment now begins.</p>
    <p>Some sounds may be incomplete.</p>
    <p>Choose the closest vowel, even if you are uncertain.</p>
  `,
  choices: ['Start main trials']
});

// MAIN EXPERIMENT
// Randomise!
const mainTrials = jsPsych.randomization.shuffle(stimuli);

mainTrials.forEach((item, i) => {
  timeline.push(makeTrial(item, 'main', i + 1, mainTrials.length));
});

// Final screen, and data CSV export (I changed this for a more minimal output, eliminate what I don't need like the in HTML)
timeline.push({
  type: jsPsychHtmlButtonResponse,

  stimulus:
      `<h2>Finished!</h2>
    <p>Thank you for participating!!</p>
    <p>Please download your responses as a CSV file.</p>`,

  choices: ['Download results CSV'],

   on_finish: function() {
    jsPsych.data.get()
      .filter({ task: 'identification' })
      .filterColumns([
        'participant_code', 'phase', 'target_vowel', 'condition', 'response_vowel', 'correct', 'rt', 'rt_decision', 'replay_count', 'response_method'
      ])
      .localSave('csv', `stage-4-${participantCode}-results.csv`);
  }
});


// Run
jsPsych.run(timeline);