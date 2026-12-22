/* Song repertoire and the ten-step way of learning one.
   Keys, tempos and chords are deliberately left blank: finding them is steps 2 and 3,
   and a wrong answer printed here would teach you the wrong thing.
   Lesson times come from the videos' own chapters. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const s = (id, title, artist, genre, level, why, x) => Object.assign({ id, title, artist, genre, level, why, lessons: [], sections: [] }, x);

  const SONGS = [
    s('sg-openeyes', 'Open the Eyes of My Heart', 'Paul Baloche', 'worship', 1, 'Simple changes, so you can work on groove and ghost notes.', { lessons: [{ v: '_boHe7ZdHms', at: 30 }], sections: ['First progression', 'Second progression', 'Fills'] }),
    s('sg-because', 'Because He Lives', 'Bill and Gloria Gaither', 'worship', 2, 'A hymn with room for licks into the 4, 3 and 6.', { lessons: [{ v: 'v_OUT_xi5ro', at: 170 }], sections: ['First groove', 'Licks into the 4 and 3', 'Licks into the 6 and 4', 'Second groove'] }),
    s('sg-waymaker', 'Way Maker', 'Sinach', 'worship', 2, 'Four chords round and round: perfect for practising the 6 chord.', { lessons: [{ v: 'eyMyZyXEZsQ', at: 0 }] }),
    s('sg-nyagyidi', 'Nya Gyidi', 'Joe Mettle', 'worship', 2, 'Teaches a percussive sound as well as the chords.', { lessons: [{ v: 'L7ReayyeW9k', at: 93 }], sections: ['Percussive sound', 'Intro', 'Main progression'] }),
    s('sg-oteme', 'Ote Me Mu', 'Ohemaa Mercy ft. MOG', 'praise', 2, 'A complete arrangement, including a key change.', { lessons: [{ v: 'f21o5myc1-8', at: 34 }], sections: ['Intro', 'Verse', 'Chorus', 'Second verse and fills', 'Bridge and key change', 'Turnaround'] }),
    s('sg-defe', 'Defe Defe', 'Team Eternity', 'praise', 2, 'Several sections and a clear play-along in the lesson.', { lessons: [{ v: '5pJoD-jWwjI', at: 34 }], sections: ['Intro', 'Verse', 'Pre-chorus', 'Bridge', 'Rap section', 'Final progression'] }),
    s('sg-eyeawuradi', 'Eye Awuradi', 'Sandy Asare', 'praise', 2, 'A praise song taken step by step.', { lessons: [{ v: 'ehEeMkOGeW4', at: 0 }] }),
    s('sg-awesome', 'Awesome God', 'Praise version', 'praise', 2, 'Five different lines for one song: a lesson in variation.', { lessons: [{ v: 'CJNUeJZjiQI', at: 95 }] }),
    s('sg-gyata', 'Gyatabruwaa', '', 'praise', 2, 'Three beats in a bar. It fixes the habit of always counting four.', { lessons: [{ v: 'i_Dza0Slgqg', at: 585 }] }),
    s('sg-sanbra', 'Sanbra', 'Sandy Asare', 'highlife', 2, 'A sweet highlife line with a full breakdown.', { lessons: [{ v: 'rzt4wj0xiPI', at: 357 }], sections: ['Main line', 'Variations'] }),
    s('sg-wohaw', 'Wo Haw Ne Sen', 'Yaw Sarpong', 'highlife', 2, 'Long, singing bass phrases, given in sol-fa.', { lessons: [{ v: '59KyTg345E0', at: 56 }], sections: ['Chorus and intro', 'Verse'] }),
    s('sg-mempe', 'Mempɛ Nkuguo', 'Yaw Sarpong', 'highlife', 1, 'Short lesson, one main line and its variations.', { lessons: [{ v: '4E1wgSl1sgs', at: 87 }], sections: ['Main line', 'Variations', 'Bridge'] }),
    s('sg-amponsah', 'Yaa Amponsah', 'Traditional', 'highlife', 2, 'The song highlife grew out of. Every Ghanaian bass player should know how it moves.'),
    s('sg-allforyou', 'All For You', 'E.T. Mensah', 'highlife', 2, 'Classic dance-band highlife. Listen for how the bass walks.'),
    s('sg-tide', 'The Tide Is High', 'The Paragons', 'reggae', 1, 'A gentle first reggae line.', { lessons: [{ v: 'VDI_soZWcOc', at: 62 }] }),
    s('sg-redwine', 'Red Red Wine', 'UB40', 'reggae', 1, 'Steady, melodic and slow enough to get the feel right.', { lessons: [{ v: 'VDI_soZWcOc', at: 261 }] }),
    s('sg-onelove', 'One Love', 'Bob Marley', 'reggae', 1, 'You already know how it sounds, which makes it easy to check yourself.', { lessons: [{ v: 'VDI_soZWcOc', at: 387 }] }),
    s('sg-wommere', 'Wo Mmere Pa Mu', 'Jane and Bernice', 'reggae', 2, 'Gospel reggae: both of your worlds in one song.', { lessons: [{ v: 'uzW_i27T9og', at: 121 }], sections: ['Intro', 'Main line', 'Chorus'] }),
    s('sg-lady', 'Lady', 'Fela Kuti', 'afrobeat', 2, 'One riff that has to survive ten minutes.', { lessons: [{ v: 'oYe6iJDV4Zk', at: 104 }] }),
    s('sg-gentleman', 'Gentleman', 'Fela Kuti', 'afrobeat', 2, 'Syncopation and patience.', { lessons: [{ v: 'oYe6iJDV4Zk', at: 43 }] }),
    s('sg-water', 'Water No Get Enemy', 'Fela Kuti', 'afrobeat', 3, 'Shows how the bass fits between guitar, keys and drums.', { lessons: [{ v: 'opd9g5Njuzs', at: 0 }] }),
    s('sg-colonial', 'Colonial Mentality', 'Fela Kuti', 'afrobeat', 2, 'Two lessons on the same line, so you can compare.', { lessons: [{ v: 'BzI7Anw98Ks', at: 0 }, { v: '2XRLHSBwP1c', at: 224 }] }),
    s('sg-carwash', 'Car Wash', 'Rose Royce', 'funk', 3, 'A string-skipping workout that people will dance to.', { lessons: [{ v: 'Obny_E08-ko', at: 918 }] }),
    s('sg-whatiship', 'What Is Hip?', 'Tower of Power', 'funk', 3, 'A long-term goal: fast, muted sixteenths.', { lessons: [{ v: '8Q3aXjG7Z5s', at: 156 }], sections: ['Intro', 'Verse', 'Chorus'] }),
    s('sg-goodtimes', 'Good Times', 'Chic', 'funk', 2, 'Bernard Edwards. Space, chromatic notes and a perfect pocket.'),
    s('sg-door', 'Leave the Door Open', 'Silk Sonic', 'rnb', 3, 'Modern soul with three licks worth stealing.', { lessons: [{ v: 'KArsLHz2Uns', at: 234 }] }),
    s('sg-until', 'Until You Come Back to Me', 'Aretha Franklin', 'rnb', 3, 'Chuck Rainey\'s touch: every note has its own length.', { lessons: [{ v: 'CuMD54NEvhQ', at: 365 }] }),
    s('sg-mygirl', 'My Girl', 'The Temptations', 'rnb', 1, 'One of the first basslines everyone recognises.'),
    s('sg-billie', 'Billie Jean', 'Michael Jackson', 'pop', 2, 'Even eighth notes, played with total control.', { lessons: [{ v: 'vSUc_5MTKU4', at: 120 }], sections: ['Main groove', 'Chorus'] }),
    s('sg-feelgood', 'Feel Good Inc.', 'Gorillaz', 'pop', 2, 'A famous riff broken into five steps.', { lessons: [{ v: '2FEFoC3OsgU', at: 20 }], sections: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'] }),
    s('sg-thunder', 'Thunderstruck', 'AC/DC', 'rock', 1, 'Pure right-hand stamina.', { lessons: [{ v: 'Obny_E08-ko', at: 166 }] }),
    s('sg-standing', 'I Saw Her Standing There', 'The Beatles', 'rock', 2, 'A walking rock and roll line at full speed.', { lessons: [{ v: 'Obny_E08-ko', at: 652 }] }),
    s('sg-sowhat', 'So What', 'Miles Davis', 'jazz', 2, 'The bass plays the tune. Paul Chambers shows you how.'),
    s('sg-autumn', 'Autumn Leaves', 'Jazz standard', 'jazz', 3, 'Built almost entirely from 2-5-1s, so it is the best place to use your walking lines.')
  ];

  const STEPS = [
    { id: 'listen', name: 'Listen to the original', do: 'Twice through, no bass in your hands. The second time, listen only to the bass.' },
    { id: 'key', name: 'Find the key and tempo', do: 'Hum the note that feels like home, then find it on your E string. Tap the tempo below.' },
    { id: 'chords', name: 'Find the chord progression', do: 'Find the bass note under each change first. Then write them as numbers.' },
    { id: 'role', name: 'What is the bass doing?', do: 'Is it holding the floor, answering the singer, or carrying the tune? Write one sentence.' },
    { id: 'riff', name: 'Learn the main riff', do: 'Two bars at half speed. Sing it before you play it.' },
    { id: 'sections', name: 'Split it into sections', do: 'Name each part and tick it when you can play it slowly without stopping.' },
    { id: 'joins', name: 'Fix the difficult joins', do: 'Loop only the last bar of one part and the first bar of the next.' },
    { id: 'along', name: 'Play along with the original', do: 'Start at 0.75 speed. Then full speed, all the way through, even with mistakes.' },
    { id: 'memory', name: 'Play it without looking', do: 'No tab, no screen. If you get lost, find the root and carry on.' },
    { id: 'own', name: 'Make your own version', do: 'Change one fill, one rhythm or one approach note. Write down what you changed.' }
  ];
  Object.assign(BC.content, { SONGS, STEPS });
})(typeof window !== 'undefined' ? window : globalThis);
