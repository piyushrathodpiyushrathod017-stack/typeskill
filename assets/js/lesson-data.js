// TypeSkill — Original Lesson Data
// 30 original lessons: 10 Beginner, 10 Intermediate, 10 Advanced

// Finger mapping for all standard keys
var FINGER_MAP = {
  '`':'left-pinky','1':'left-pinky','q':'left-pinky','a':'left-pinky','z':'left-pinky',
  '2':'left-ring','w':'left-ring','s':'left-ring','x':'left-ring',
  '3':'left-middle','e':'left-middle','d':'left-middle','c':'left-middle',
  '4':'left-index','5':'left-index','r':'left-index','t':'left-index',
  'f':'left-index','g':'left-index','v':'left-index','b':'left-index',
  '6':'right-index','7':'right-index','y':'right-index','u':'right-index',
  'h':'right-index','j':'right-index','n':'right-index','m':'right-index',
  '8':'right-middle','i':'right-middle','k':'right-middle',',':'right-middle',
  '9':'right-ring','o':'right-ring','l':'right-ring','.' :'right-ring',
  '0':'right-pinky','-':'right-pinky','=':'right-pinky','p':'right-pinky',
  '[':'right-pinky',']':'right-pinky','\\':'right-pinky',';':'right-pinky',
  "'":'right-pinky','/':'right-pinky',' ':'thumb'
};

var FINGER_LABELS = {
  'left-pinky':'Left Pinky',
  'left-ring':'Left Ring',
  'left-middle':'Left Middle',
  'left-index':'Left Index',
  'right-index':'Right Index',
  'right-middle':'Right Middle',
  'right-ring':'Right Ring',
  'right-pinky':'Right Pinky',
  'thumb':'Thumb'
};

var FINGER_HAND = {
  'left-pinky':'left','left-ring':'left','left-middle':'left','left-index':'left',
  'right-index':'right','right-middle':'right','right-ring':'right','right-pinky':'right',
  'thumb':'left'
};

// Finger position mapping for hand diagram (0-4 left hand, 5-9 right hand)
var FINGER_POS = {
  'left-pinky':0,'left-ring':1,'left-middle':2,'left-index':3,
  'right-index':6,'right-middle':7,'right-ring':8,'right-pinky':9,
  'thumb':4
};

var LESSON_DATA = [
  // ===== BEGINNER LESSONS =====
  {
    id: 'B1',
    level: 'beginner',
    row: 'home',
    title: 'Home Row Basics',
    description: 'Learn the home row keys: A S D F J K L and semicolon. These are your anchor positions.',
    instruction: 'Place your left fingers on A S D F and right fingers on J K L semicolon. Type each letter shown without looking at your hands.',
    fingerTip: 'Feel for the bumps on F and J keys. Those mark your index finger positions.',
    practiceText: 'aaa sss ddd fff jjj kkk lll aaa sss ddd fff jjj kkk lll asdf jkl asdf jkl asdf jkl asdf jkl asdf jkl asdf jkl',
    accuracyTarget: 85,
    wpmTarget: 10,
    estimatedMinutes: 5
  },
  {
    id: 'B2',
    level: 'beginner',
    row: 'home',
    title: 'F and J Finger Anchors',
    description: 'Master the anchor keys F and J which guide all other finger movements.',
    instruction: 'Return your index fingers to F and J after every key press. This builds muscle memory.',
    fingerTip: 'Your index fingers should always find their way back to F and J without thinking.',
    practiceText: 'ff jj ff jj fj fj fj fj jf jf jf jf fjj fjj jff jff fja fja jsl jsl fjd fjd skf skf jfd jfd',
    accuracyTarget: 85,
    wpmTarget: 10,
    estimatedMinutes: 5
  },
  {
    id: 'B3',
    level: 'beginner',
    row: 'home',
    title: 'A S D F Practice',
    description: 'Build strength in your left hand with the home row keys A S D F.',
    instruction: 'Use your left pinky for A, ring for S, middle for D, index for F. Keep your right hand ready on the home row.',
    fingerTip: 'Keep your wrist straight and fingers curved. Only move the finger needed for each key.',
    practiceText: 'as as as as ad ad ad ad af af af af sd sd sd sd sf sf sf sf df df df df asdf asdf asdf asdf',
    accuracyTarget: 85,
    wpmTarget: 12,
    estimatedMinutes: 5
  },
  {
    id: 'B4',
    level: 'beginner',
    row: 'home',
    title: 'J K L Semicolon Practice',
    description: 'Build strength in your right hand with the home row keys J K L and semicolon.',
    instruction: 'Use your right index for J, middle for K, ring for L, pinky for semicolon. Type each sequence cleanly.',
    fingerTip: 'Your right pinky handles the semicolon key. Keep it close to the home row position.',
    practiceText: 'jk jk jk jk jl jl jl jl j j j k k k l l l jkl jkl jkl jkl jkl jkl jkl jkl lkj lkj lkj lkj',
    accuracyTarget: 85,
    wpmTarget: 12,
    estimatedMinutes: 5
  },
  {
    id: 'B5',
    level: 'beginner',
    row: 'home',
    title: 'Home Row Words',
    description: 'Type simple words using only home row keys to build confidence.',
    instruction: 'Type each word using only home row fingers. Do not look at the keyboard. Focus on accuracy.',
    fingerTip: 'Say each letter in your mind as you type it. This connects thought to finger movement.',
    practiceText: 'as ask sad dad fall flask ask dad salad ask dad salad flask salad ask dad salad flask salad ask dad',
    accuracyTarget: 85,
    wpmTarget: 12,
    estimatedMinutes: 6
  },
  {
    id: 'B6',
    level: 'beginner',
    row: 'top',
    title: 'Top Row Reach',
    description: 'Reach up from the home row to type Q W E R T Y U I O P.',
    instruction: 'From home row, reach each finger up one row. Left pinky to Q, ring to W, middle to E, index to R and T. Right index to Y and U, middle to I, ring to O, pinky to P.',
    fingerTip: 'Return each finger to its home row key immediately after reaching up. Do not let fingers wander.',
    practiceText: 'qw qw qw er er er ty ty ty ui ui ui op op op qwe qwe rty rty uio uio oip oip qwert qwert qwert',
    accuracyTarget: 80,
    wpmTarget: 10,
    estimatedMinutes: 6
  },
  {
    id: 'B7',
    level: 'beginner',
    row: 'bottom',
    title: 'Bottom Row Control',
    description: 'Reach down to type Z X C V B N M and comma, period, slash.',
    instruction: 'From home row, reach each finger down one row. Left pinky to Z, ring to X, middle to C, index to V and B. Right index to N and M.',
    fingerTip: 'The bottom row requires the longest reach. Keep your hand steady and only move the needed finger.',
    practiceText: 'zx zx zx cv cv cv vb vb vb nm nm nm zxc zxc vbn vbn mnb mnb zxcv zxcv vbnm vbnm zxcvbnm zxcvbnm',
    accuracyTarget: 80,
    wpmTarget: 10,
    estimatedMinutes: 6
  },
  {
    id: 'B8',
    level: 'beginner',
    row: 'home',
    title: 'Capital Letters First Steps',
    description: 'Learn to use the Shift key for capital letters.',
    instruction: 'Use your left pinky for the left Shift key when capitalizing right-hand letters. Use your right pinky for the right Shift key when capitalizing left-hand letters.',
    fingerTip: 'Press and hold Shift with the opposite hand pinky, then press the letter with your other hand.',
    practiceText: 'Aa Ss Dd Ff Jj Kk Ll Aa Ss Dd Ff Jj Kk Ll As As Ad Ad Aj Aj Ak Ak Al Al Ask Ask Lad Lad Fall Fall',
    accuracyTarget: 80,
    wpmTarget: 10,
    estimatedMinutes: 7
  },
  {
    id: 'B9',
    level: 'beginner',
    row: 'home',
    title: 'Simple Sentences',
    description: 'Type complete short sentences using all the keys you have learned.',
    instruction: 'Read each sentence once, then type it. Focus on accuracy over speed.',
    fingerTip: 'Look at the screen, not the keyboard. Your fingers know where the keys are.',
    practiceText: 'I am a sad lad. All is well. Dad has a fall. I ask for a salad. Jill has a flask. We all had a fall. Ask Dad for the key. Sam has a red lab. Jan had a big fall. It is all good.',
    accuracyTarget: 85,
    wpmTarget: 10,
    estimatedMinutes: 8
  },
  {
    id: 'B10',
    level: 'beginner',
    row: 'home',
    title: 'Beginner Review',
    description: 'Review all beginner concepts in one comprehensive practice session.',
    instruction: 'Type each line carefully. This lesson tests everything you have learned so far.',
    fingerTip: 'If you make a mistake, pause briefly then continue. Do not rush.',
    practiceText: 'The fat cat sat on the red mat. Sam and Jim ran to the big van. We can see the tall tree. Put the cup on the desk. Get the book from the bag. I like to run in the sun. The bus will come at noon. She put her pen on the desk. He has a new red car. We went to the park for fun.',
    accuracyTarget: 85,
    wpmTarget: 12,
    estimatedMinutes: 8
  },
  // ===== INTERMEDIATE LESSONS =====
  {
    id: 'I1',
    level: 'intermediate',
    row: 'numbers',
    title: 'Number Row Introduction',
    description: 'Learn to type numbers 1 through 0 without looking at the keyboard.',
    instruction: 'Reach up two rows from home position for numbers. Each finger handles specific numbers similarly to letter rows.',
    fingerTip: 'Practice the number row in sequence first, then random order. Numbers require precise finger extension.',
    practiceText: '11 22 33 44 55 66 77 88 99 00 12 34 56 78 90 98 76 54 32 10 123 456 789 012 345 678 901 234 567 890',
    accuracyTarget: 85,
    wpmTarget: 12,
    estimatedMinutes: 7
  },
  {
    id: 'I2',
    level: 'intermediate',
    row: 'punctuation',
    title: 'Punctuation Practice',
    description: 'Master commas, periods, question marks, exclamation marks, quotes, and apostrophes.',
    instruction: 'Punctuation keys require precise finger stretches. Take your time to hit the correct key.',
    fingerTip: 'The period is under your right ring finger. The comma under your right middle finger. Question mark requires left Shift.',
    practiceText: 'Hello, how are you? I am doing well. Yes! Let us go. She said, "Hello there." It is John\'s book. Stop! Wait here. Where are you going? I have one, two, three. "Help!" she cried. Don\'t go. Really? Yes!',
    accuracyTarget: 85,
    wpmTarget: 12,
    estimatedMinutes: 7
  },
  {
    id: 'I3',
    level: 'intermediate',
    row: 'home',
    title: 'Common Words Builder',
    description: 'Build speed with the most common English words used in everyday writing.',
    instruction: 'Type each word group with smooth rhythm. Focus on flow between letters.',
    fingerTip: 'Common words like "the" and "and" should become automatic. Your fingers should know them without thinking.',
    practiceText: 'the and for are but not you all can had her was one our out has have from they been some what when where which their there could would about after also into just like make more over than them then time very were with well back call',
    accuracyTarget: 90,
    wpmTarget: 15,
    estimatedMinutes: 7
  },
  {
    id: 'I4',
    level: 'intermediate',
    row: 'top',
    title: 'Top Row Words',
    description: 'Practice words that use top row letters extensively.',
    instruction: 'These words require reaching up from home row. Return to home row between words.',
    fingerTip: 'Pay extra attention to Q and P which use your pinky fingers. These are easy to miss.',
    practiceText: 'quick quite quiet quote equip request require power upper type trip write writer poetry report proper upper power quiet quite quick quit quote require request require upper type write writer poetry report proper power trip trip type write write quick quote quiet quite',
    accuracyTarget: 85,
    wpmTarget: 14,
    estimatedMinutes: 7
  },
  {
    id: 'I5',
    level: 'intermediate',
    row: 'bottom',
    title: 'Bottom Row Words',
    description: 'Practice words that use bottom row letters.',
    instruction: 'These words require reaching down from home row. Keep your hands stable.',
    fingerTip: 'Bottom row letters Z X C V B N M are less frequent but essential. Words like "very" and "move" build bottom row comfort.',
    practiceText: 'very move make come can man van box mix next exam exact example maximum complex context expect explain explore amazing amazing amazing maximize maximum mix box exam example maximum complex context expect explain explore',
    accuracyTarget: 85,
    wpmTarget: 14,
    estimatedMinutes: 7
  },
  {
    id: 'I6',
    level: 'intermediate',
    row: 'home',
    title: 'Sentence Flow',
    description: 'Type flowing sentences with mixed vocabulary and punctuation.',
    instruction: 'Read the full sentence before typing. Aim for smooth, continuous typing.',
    fingerTip: 'Look ahead in the sentence while your fingers type the current word. This anticipation improves flow.',
    practiceText: 'She walked to the store to buy some bread and milk. The sun was bright and warm on that summer afternoon. He could not find his keys anywhere in the house. They decided to go to the beach for the weekend. The teacher asked the students to read the next chapter. I enjoy reading books about history and science.',
    accuracyTarget: 90,
    wpmTarget: 15,
    estimatedMinutes: 8
  },
  {
    id: 'I7',
    level: 'intermediate',
    row: 'home',
    title: 'Speed Builder One',
    description: 'Focus on increasing typing speed while maintaining good accuracy.',
    instruction: 'Type each word group as quickly as you can while staying accurate. Push your speed.',
    fingerTip: 'Set a personal target. Try to beat your previous time for each line.',
    practiceText: 'time make come like more over than them then time very were with well make come like more over than them time make come like more over than them then time very were well make like more time come very well than with them over make like time well very with than them over more',
    accuracyTarget: 85,
    wpmTarget: 18,
    estimatedMinutes: 7
  },
  {
    id: 'I8',
    level: 'intermediate',
    row: 'home',
    title: 'Accuracy Builder One',
    description: 'Focus on precision. Slow down and type every character correctly.',
    instruction: 'Accuracy is your only goal. If you make a mistake, start the line again.',
    fingerTip: 'Watch your fingers. Ensure each finger presses only its assigned keys. Do not let fingers drift.',
    practiceText: 'She sells sea shells by the sea shore. Peter Piper picked a peck of pickled peppers. How much wood would a woodchuck chuck if a woodchuck could chuck wood. Six slippery snails slid slowly seaward. Fuzzy Wuzzy was a bear. Fuzzy Wuzzy had no hair.',
    accuracyTarget: 95,
    wpmTarget: 12,
    estimatedMinutes: 8
  },
  {
    id: 'I9',
    level: 'intermediate',
    row: 'home',
    title: 'Case Switching Mastery',
    description: 'Practice smooth switching between lowercase, uppercase, and punctuation.',
    instruction: 'Pay attention to capitalization rules while maintaining typing flow.',
    fingerTip: 'Plan ahead. If you see a capital letter coming, prepare your Shift finger in advance.',
    practiceText: 'The United States of America is a large country. Dr. Smith lives at 123 Main Street, New York. She asked, "What time does the meeting start?" On January 1st, 2026, we will begin the new project. Please send the report to Mr. Johnson by Friday at 5:00 PM.',
    accuracyTarget: 90,
    wpmTarget: 14,
    estimatedMinutes: 8
  },
  {
    id: 'I10',
    level: 'intermediate',
    row: 'home',
    title: 'Intermediate Review',
    description: 'Comprehensive review of all intermediate skills.',
    instruction: 'This final intermediate lesson combines everything you have practiced.',
    fingerTip: 'Trust your muscle memory. If you feel tired, take a short break before continuing.',
    practiceText: 'The quick brown fox jumps over the lazy dog near the river bank. She sells seashells by the seashore every single day. Learning to type requires patience and daily practice. The best way to improve is to practice for fifteen minutes each day. Focus on accuracy first and your speed will increase naturally. Before long, you will type faster than you ever thought possible.',
    accuracyTarget: 90,
    wpmTarget: 16,
    estimatedMinutes: 8
  },
  // ===== ADVANCED LESSONS =====
  {
    id: 'A1',
    level: 'advanced',
    row: 'home',
    title: 'Paragraph Endurance',
    description: 'Build typing endurance with longer paragraphs.',
    instruction: 'Type the entire paragraph without stopping. Maintain consistent speed throughout.',
    fingerTip: 'Breathe steadily and keep a relaxed posture. Tension slows you down.',
    practiceText: 'Typing endurance is built through consistent practice over time. When you first start typing longer passages, you may notice your accuracy dropping after the first few minutes. This is normal. Your finger muscles need to build stamina, just like any other muscle in your body. The key is to practice regularly and gradually increase the length of your practice sessions. Start with short paragraphs and work your way up to full pages. Remember to maintain good posture throughout your practice sessions. Sit up straight with your feet flat on the floor and your wrists in a neutral position.',
    accuracyTarget: 90,
    wpmTarget: 20,
    estimatedMinutes: 10
  },
  {
    id: 'A2',
    level: 'advanced',
    row: 'numbers',
    title: 'Numbers and Symbols',
    description: 'Type complex sequences with numbers, symbols, and special characters.',
    instruction: 'These exercises combine letters, numbers, and symbols. Precision is essential.',
    fingerTip: 'Symbol keys like @ and & require Shift. Plan which hand presses Shift and which presses the symbol.',
    practiceText: 'The price is $45.99 for the basic package. Contact support@example.com for assistance. Page 42 of the report shows a 15% increase in Q3 revenue. The meeting is at 3:30 PM in Room #204. Use the code SAVE20 to get 20% off your next purchase. Total: $1,234.56 for items #45, #78, and #90.',
    accuracyTarget: 90,
    wpmTarget: 18,
    estimatedMinutes: 9
  },
  {
    id: 'A3',
    level: 'advanced',
    row: 'home',
    title: 'Speed Builder Two',
    description: 'High-speed typing drills for advanced users.',
    instruction: 'Type each line at maximum speed. Challenge yourself to beat your best time.',
    fingerTip: 'Relax your hands. Tension is the enemy of speed. Loose fingers move faster.',
    practiceText: 'the quick brown fox jumps over the lazy dog the quick brown fox jumps over the lazy dog the quick brown fox jumps over the lazy dog a quick movement of the enemy will jeopardize six gunboats several fabulous dixie jazz groups play with quick movement jazz and saxophone the five boxing wizards jump quickly how vexingly quick daft zebras jump the jay pig fox zebra and my wolves quack',
    accuracyTarget: 85,
    wpmTarget: 25,
    estimatedMinutes: 8
  },
  {
    id: 'A4',
    level: 'advanced',
    row: 'home',
    title: 'Accuracy Builder Two',
    description: 'Challenge-level accuracy drills. Every character must be correct.',
    instruction: 'Type at a slow, deliberate pace. The goal is 99% accuracy or better.',
    fingerTip: 'Watch the screen, not your hands. Trust your finger placement. Correct each mistake immediately.',
    practiceText: 'Accurate typing requires deliberate practice and focused attention. Every keystroke matters. When you type with precision, you produce cleaner work and waste less time correcting errors. The most accurate typists type at a steady, controlled pace. They do not rush. They understand that accuracy is the foundation upon which speed is built. A typist who types fifty words per minute with ninety-nine percent accuracy is more productive than one who types seventy words per minute with eighty-five percent accuracy.',
    accuracyTarget: 96,
    wpmTarget: 15,
    estimatedMinutes: 9
  },
  {
    id: 'A5',
    level: 'advanced',
    row: 'home',
    title: 'Mixed Case Challenge',
    description: 'Complex text with mixed case, punctuation, and numbers.',
    instruction: 'Type the following mixed-content passages. Pay attention to every detail.',
    fingerTip: 'Read one phrase ahead. Your eyes should be ahead of your fingers at all times.',
    practiceText: 'Dr. K. Smith (PhD) published her research in the Journal of Science, Vol. 42, pp. 123-135. The study found that 87.5% of participants improved their typing speed by at least 15 WPM after 30 days of practice. "These results are remarkable," said Prof. Johnson from MIT. The research team included members from Harvard, Yale, and Stanford. Contact the lead author at k.smith@research.edu for more information about the study methodology.',
    accuracyTarget: 92,
    wpmTarget: 20,
    estimatedMinutes: 9
  },
  {
    id: 'A6',
    level: 'advanced',
    row: 'home',
    title: 'Exam Simulation',
    description: 'Simulate a timed typing exam with challenging content.',
    instruction: 'Type the passage as if you were in a real exam. Maintain composure and consistency.',
    fingerTip: 'Treat this like a real exam. Minimize mistakes. If you make one, do not panic. Move on smoothly.',
    practiceText: 'In the modern digital age, typing proficiency has become an essential skill for academic success and professional development. Students who develop strong keyboard skills early in their education gain a significant advantage in their ability to produce written work efficiently. Research indicates that the average college student spends over three hours per day typing assignments, emails, and research notes. Those who type quickly and accurately complete their work in less time with fewer errors, leading to higher quality output and reduced stress. Educational institutions increasingly recognize the importance of typing instruction and many now include keyboarding skills as part of their standard curriculum.',
    accuracyTarget: 92,
    wpmTarget: 22,
    estimatedMinutes: 10
  },
  {
    id: 'A7',
    level: 'advanced',
    row: 'home',
    title: 'Technical Text',
    description: 'Type technical content with specialized vocabulary and formatting.',
    instruction: 'Technical typing requires extra attention to detail. Take your time with unfamiliar terms.',
    fingerTip: 'Technical terms like "configuration" and "implementation" are long words. Break them into syllables in your mind.',
    practiceText: 'The function configuration requires three parameters: inputDirectory, outputFormat, and maxFileSize. The default value for maxFileSize is 10485760 bytes which equals approximately ten megabytes. To implement this configuration, call the initialize method with the appropriate arguments. The system supports XML, JSON, and CSV output formats. Error handling is implemented through try-catch blocks that log exceptions to the system event log. The database connection string uses the following format: Server=localhost; Database=typing_data; User Id=admin; Password=securePassword;',
    accuracyTarget: 90,
    wpmTarget: 18,
    estimatedMinutes: 10
  },
  {
    id: 'A8',
    level: 'advanced',
    row: 'home',
    title: 'Creative Writing Flow',
    description: 'Type flowing creative prose to build natural typing rhythm.',
    instruction: 'Focus on the rhythm of the language. Let the words flow through your fingers.',
    fingerTip: 'Creative text has a natural rhythm. Match your typing pace to the rhythm of the sentences.',
    practiceText: 'The morning sun cast long shadows across the garden path as she walked through the dewy grass. The old oak tree stood guard at the far end of the yard, its branches reaching toward the sky like ancient arms. A gentle breeze carried the scent of freshly cut grass and wild roses. Birds chattered in the hedges, beginning their daily routine of finding food and greeting the new day. She paused at the garden gate and took a deep breath, savoring the peace of the early morning hour before the rest of the world awoke.',
    accuracyTarget: 92,
    wpmTarget: 22,
    estimatedMinutes: 9
  },
  {
    id: 'A9',
    level: 'advanced',
    row: 'home',
    title: 'Mixed Content Challenge',
    description: 'Type varied content types in sequence: prose, data, and dialogue.',
    instruction: 'Adapt your typing style to each content type. Prose is flowing, data is precise, dialogue is natural.',
    fingerTip: 'Shift mental gears between content types. Data entry requires different focus than creative typing.',
    practiceText: 'The quarterly report showed the following metrics: Q1 revenue was $1.2 million, Q2 was $1.5 million, Q3 reached $1.8 million, and Q4 hit $2.1 million. Total annual growth was 75%. Customer satisfaction scores averaged 4.7 out of 5.0 across all regions. "This has been our best year yet," said the CEO during the investor call. "Our new product line exceeded expectations and we are projecting continued growth in the coming year." Regional breakdown: North America 42%, Europe 31%, Asia-Pacific 22%, and other regions 5%.',
    accuracyTarget: 90,
    wpmTarget: 20,
    estimatedMinutes: 10
  },
  {
    id: 'A10',
    level: 'advanced',
    row: 'home',
    title: 'Master Challenge',
    description: 'The final challenge. Combine all skills in one ultimate typing test.',
    instruction: 'This is your mastery test. Type the entire passage with your best speed and accuracy.',
    fingerTip: 'You have practiced all the skills. Trust your training. You are ready for this.',
    practiceText: 'Typing mastery is the result of deliberate practice, proper technique, and consistent effort over time. The journey from beginner to expert typist is measured not in days or weeks but in the quality of practice sessions completed along the way. Each lesson builds upon the previous one, creating a foundation of muscle memory that grows stronger with every session. The most successful typists share common habits: they practice daily, they focus on accuracy before speed, they maintain proper posture, and they track their progress over time. They understand that typing is not just a mechanical skill but a cognitive one that connects the mind to the written word through the fingertips. Whether you are typing an essay, writing code, composing an email, or creating a report, your typing ability directly affects your productivity and the quality of your output. The effort you invest in improving your typing skills will serve you throughout your academic and professional life. Congratulations on completing this lesson series. Your dedication to improving your typing skills demonstrates the kind of commitment that leads to success in any endeavor you choose to pursue.',
    accuracyTarget: 92,
    wpmTarget: 25,
    estimatedMinutes: 12
  }
];

// Generate lesson steps from practice text
// Groups characters into short sequences for a more guided experience
function generateLessonSteps(lesson) {
  if (lesson.steps && lesson.steps.length > 0) return lesson.steps;
  var text = lesson.practiceText || '';
  var chars = text.split('');
  var steps = [];
  var buffer = [];

  function flushBuffer() {
    if (buffer.length === 0) return;
    if (buffer.length === 1) {
      var c = buffer[0];
      steps.push({
        type: 'key',
        target: c,
        display: c === ' ' ? 'Space' : c.toUpperCase(),
        finger: FINGER_MAP[c] || '',
        instruction: FINGER_MAP[c] ? 'Use your ' + FINGER_LABELS[FINGER_MAP[c]] : 'Type this key'
      });
    } else {
      steps.push({
        type: 'sequence',
        chars: buffer.slice(),
        display: buffer.map(function(x) { return x === ' ' ? 'Space' : x.toUpperCase(); }).join(' '),
        instruction: 'Type this sequence'
      });
    }
    buffer = [];
  }

  for (var i = 0; i < chars.length; i++) {
    var ch = chars[i];
    if (ch === ' ') {
      flushBuffer();
      steps.push({
        type: 'key',
        target: ' ',
        display: 'Space',
        finger: 'thumb',
        instruction: 'Use your Thumb'
      });
    } else {
      buffer.push(ch);
      if (buffer.length >= 5) flushBuffer();
    }
  }
  flushBuffer();

  // If no steps were generated, create a placeholder
  if (steps.length === 0) {
    steps.push({
      type: 'key',
      target: 'a',
      display: 'A',
      finger: 'left-pinky',
      instruction: 'Use your Left Pinky'
    });
  }

  return steps;
}

// TypeSkill — Lesson Units (modeled on the typing.com lesson library)
// Groups the 30 original lessons into themed units with progress tracking.
var UNIT_DATA = [
  {
    id: 'starting-out',
    title: 'Starting Out',
    subtitle: 'Home row foundations — J, F and Space',
    icon: '🏁',
    lessons: ['B1', 'B2', 'B3', 'B4', 'B5']
  },
  {
    id: 'reaching-out',
    title: 'Reaching Out',
    subtitle: 'Top row, bottom row and capital letters',
    icon: '⬆️',
    lessons: ['B6', 'B7', 'B8']
  },
  {
    id: 'the-home-stretch',
    title: 'The Home Stretch',
    subtitle: 'Sentences, numbers and punctuation',
    icon: '🏁',
    lessons: ['B9', 'B10', 'I1', 'I2']
  },
  {
    id: 'wrapping-up',
    title: 'Wrapping Up',
    subtitle: 'Intermediate speed and accuracy builders',
    icon: '🎯',
    lessons: ['I3', 'I4', 'I5', 'I6', 'I7', 'I8', 'I9', 'I10']
  },
  {
    id: 'advanced-mastery',
    title: 'Advanced Mastery',
    subtitle: 'Paragraphs, symbols and mastery challenge',
    icon: '🏆',
    lessons: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10']
  }
];

// Category tabs for the lesson library (left navigation).
var LESSON_CATEGORIES = [
  { id: 'all', label: 'Learn to Type', units: ['starting-out', 'reaching-out', 'the-home-stretch', 'wrapping-up', 'advanced-mastery'] },
  { id: 'applied', label: 'Applied Typing', units: [] },
  { id: 'beyond', label: 'Beyond Typing', units: [] },
  { id: 'computer', label: 'Computer Applications', units: [] },
  { id: 'adaptive', label: 'Adaptive Practice', units: [] }
];

function getLessonById(id) {
  return LESSON_DATA.find(function(l) { return l.id === id; }) || null;
}
