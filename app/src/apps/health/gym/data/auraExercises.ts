/** Imported from the user-provided auragym.zip on 2026-07-18 and adapted for RED Gym. */
import type { Exercise } from './auraTypes';

export const EXERCISES: Exercise[] = [
  // === CHEST (1-13) ===
  {
    id: 'ch1',
    name: 'Bench Press',
    germanName: 'Bankdrücken',
    muscleGroup: 'chest',
    difficulty: 'intermediate',
    equipment: 'barbell',
    caloriesBurned: 90,
    description: 'The standard compound movement for horizontal pressing, targeting the middle chest.',
    germanDescription: 'Die Standard-Grundübung für horizontales Drücken zur Beanspruchung der gesamten Brust.',
    steps: [
      'Lie flat on the bench with feet planted on the floor.',
      'Grip the barbell wider than shoulder-width.',
      'Unrack the bar and lower it under control to your mid-chest.',
      'Push the bar back up forcefully to the starting position.'
    ],
    germanSteps: [
      'Flach auf die Bank legen, die Füße fest auf dem Boden platzieren.',
      'Die Hantelstange etwas über schulterbreit greifen.',
      'Die Stange herausheben und kontrolliert zur Brustmitte absenken.',
      'Die Stange kraftvoll zurück in die Ausgangsposition drücken.'
    ],
    tips: ['Keep your feet flat on the floor.', 'Do not bounce the bar off your chest.'],
    germanTips: ['Füße fest auf dem Boden lassen.', 'Die Stange nicht auf der Brust federn lassen.'],
    secondaryMuscles: ['Triceps', 'Front Delts'],
    animationType: 'push'
  },
  {
    id: 'ch2',
    name: 'Incline Dumbbell Press',
    germanName: 'Schrägbankdrücken KH',
    muscleGroup: 'chest',
    difficulty: 'intermediate',
    equipment: 'dumbbell',
    caloriesBurned: 85,
    description: 'Incline press focusing on the clavicular (upper) head of the pectoralis major.',
    germanDescription: 'Schrägbankdrücken mit Kurzhanteln zur Fokussierung auf die obere Brustmuskulatur.',
    steps: [
      'Set the bench to a 30-45 degree incline.',
      'Hold dumbbells at chest height with an overhand grip.',
      'Press the dumbbells up until arms are extended.',
      'Lower them slowly to the starting position.'
    ],
    germanSteps: [
      'Die Bank auf eine Neigung von 30-45 Grad einstellen.',
      'Kurzhanteln auf Brusthöhe im Obergriff halten.',
      'Die Hanteln nach oben drücken, bis die Arme gestreckt sind.',
      'Die Hanteln langsam in die Ausgangsposition absenken.'
    ],
    tips: ['Keep dumbbells controlled.', 'Focus on upper chest squeeze.'],
    germanTips: ['Die Hanteln stets kontrollieren.', 'Auf die Kontraktion der oberen Brust fokussieren.'],
    secondaryMuscles: ['Front Delts', 'Triceps'],
    animationType: 'press'
  },
  {
    id: 'ch3',
    name: 'Decline Bench Press',
    germanName: 'Negativbankdrücken',
    muscleGroup: 'chest',
    difficulty: 'advanced',
    equipment: 'barbell',
    caloriesBurned: 90,
    description: 'Bench press on a decline bench focusing on the lower pectoral fibers.',
    germanDescription: 'Bankdrücken auf einer Negativbank zur Stärkung der unteren Brustmuskulatur.',
    steps: [
      'Secure feet in the decline bench and lie down.',
      'Grip the barbell wider than shoulder-width.',
      'Lower the bar slowly to the lower chest.',
      'Press the bar straight up.'
    ],
    germanSteps: [
      'Füße in der Negativbank sichern und hinlegen.',
      'Die Hantelstange etwas über schulterbreit greifen.',
      'Die Stange langsam zur unteren Brust absenken.',
      'Die Stange senkrecht nach oben drücken.'
    ],
    tips: ['Ensure feet are securely locked.', 'Lower with extra caution.'],
    germanTips: ['Sicherstellen, dass die Füße fest verankert sind.', 'Mit besonderer Vorsicht absenken.'],
    secondaryMuscles: ['Triceps', 'Shoulders'],
    animationType: 'push'
  },
  {
    id: 'ch4',
    name: 'Chest Flyes',
    germanName: 'Fliegende Kurzhantel',
    muscleGroup: 'chest',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 70,
    description: 'Isolation exercise to stretch and squeeze the chest fibers.',
    germanDescription: 'Isolationsübung zur Dehnung und Kontraktion der Brustmuskulatur.',
    steps: [
      'Lie flat on a bench holding dumbbells above chest.',
      'With slightly bent elbows, open arms out to the sides in an arc.',
      'Squeeze chest to bring dumbbells back together.'
    ],
    germanSteps: [
      'Flach auf die Bank legen, Kurzhanteln über der Brust halten.',
      'Mit leicht gebeugten Ellbogen die Arme bogenförmig zur Seite öffnen.',
      'Die Brust anspannen, um die Hanteln wieder zusammenzuführen.'
    ],
    tips: ['Keep elbow angle constant.', 'Do not overstretch.'],
    germanTips: ['Den Ellbogenwinkel konstant halten.', 'Nicht zu stark überdehnen.'],
    secondaryMuscles: ['Front Delts'],
    animationType: 'press'
  },
  {
    id: 'ch5',
    name: 'Cable Crossovers',
    germanName: 'Butterfly / Kabelzug über Kreuz',
    muscleGroup: 'chest',
    difficulty: 'intermediate',
    equipment: 'cable',
    caloriesBurned: 75,
    description: 'Sustained tension chest isolation using high cables.',
    germanDescription: 'Brust-Isolationsübung mit konstantem Seilzugwiderstand von oben.',
    steps: [
      'Stand midway between cable pulleys, one foot forward.',
      'Hold handles with arms extended out to sides.',
      'Pull hands forward and down in an arc to meet in front.'
    ],
    germanSteps: [
      'Mittig zwischen den Kabelzügen stehen, einen Fuß nach vorne.',
      'Die Griffe mit weit geöffneten Armen halten.',
      'Die Hände bogenförmig nach vorne und unten zusammenführen.'
    ],
    tips: ['Keep a slight bend in your elbows.', 'Focus on peak squeeze.'],
    germanTips: ['Ellbogen leicht gebeugt halten.', 'Am tiefsten Punkt maximal anspannen.'],
    secondaryMuscles: ['Front Delts'],
    animationType: 'pull'
  },
  {
    id: 'ch6',
    name: 'Push-ups',
    germanName: 'Liegestütze',
    muscleGroup: 'chest',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 80,
    description: 'The classic bodyweight exercise for horizontal pushing.',
    germanDescription: 'Die klassische Eigengewichtsübung für die gesamte Druckmuskulatur.',
    steps: [
      'Start in a high plank position, hands under shoulders.',
      'Lower chest to the floor keeping body straight.',
      'Push through hands to return to the plank.'
    ],
    germanSteps: [
      'In der Liegestützposition starten, Hände unter den Schultern.',
      'Die Brust zum Boden absenken, Körper gerade halten.',
      'Über die Hände kräftig zurück nach oben drücken.'
    ],
    tips: ['Engage core to avoid saggy hips.', 'Keep neck in neutral alignment.'],
    germanTips: ['Rumpf anspannen, um Durchhängen zu vermeiden.', 'Nacken in neutraler Position halten.'],
    secondaryMuscles: ['Triceps', 'Core'],
    animationType: 'push'
  },
  {
    id: 'ch7',
    name: 'Decline Push-ups',
    germanName: 'Negativ-Liegestütze',
    muscleGroup: 'chest',
    difficulty: 'intermediate',
    equipment: 'bodyweight',
    caloriesBurned: 85,
    description: 'Bodyweight variation targeting the upper chest with elevated feet.',
    germanDescription: 'Eigengewichts-Liegestütz zur Beanspruchung der oberen Brust mit erhöhten Füßen.',
    steps: [
      'Place feet on a bench and hands on the floor.',
      'Form a straight line from heels to head.',
      'Lower chest to the ground and push back up.'
    ],
    germanSteps: [
      'Die Füße auf eine Bank und die Hände auf den Boden platzieren.',
      'Eine gerade Linie von den Fersen zum Kopf bilden.',
      'Die Brust zum Boden absenken und wieder hochdrücken.'
    ],
    tips: ['Maintain a rigid spine.', 'Do not drop the hips.'],
    germanTips: ['Die Wirbelsäule absolut stabil halten.', 'Die Hüften nicht absinken lassen.'],
    secondaryMuscles: ['Front Delts', 'Triceps'],
    animationType: 'push'
  },
  {
    id: 'ch8',
    name: 'Incline Push-ups',
    germanName: 'Positiv-Liegestütze',
    muscleGroup: 'chest',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 70,
    description: 'Easier push-up variation targeting lower chest with elevated hands.',
    germanDescription: 'Einfachere Liegestütz-Variante zur Schonung der Gelenke und Fokus auf untere Brust.',
    steps: [
      'Place hands on an elevated platform (bench or bar).',
      'Lower chest to touch the edge of the platform.',
      'Push body away back to full extension.'
    ],
    germanSteps: [
      'Die Hände auf eine erhöhte Plattform (Bank oder Stange) legen.',
      'Die Brust absenken, bis sie die Kante leicht berührt.',
      'Den Körper kraftvoll zurück in die Ausgangsposition drücken.'
    ],
    tips: ['Keep core active.', 'Great beginner alternative.'],
    germanTips: ['Rumpf aktiv halten.', 'Hervorragende Alternative für Einsteiger.'],
    secondaryMuscles: ['Triceps', 'Shoulders'],
    animationType: 'push'
  },
  {
    id: 'ch9',
    name: 'Pec Deck Flyes',
    germanName: 'Butterfly Maschine',
    muscleGroup: 'chest',
    difficulty: 'beginner',
    equipment: 'machine',
    caloriesBurned: 65,
    description: 'Machine chest flyes providing constant resistance and perfect safety.',
    germanDescription: 'Butterfly an der Maschine für geführte, sichere Dehnung der Brust.',
    steps: [
      'Sit comfortably on the machine, back flat against pad.',
      'Grip handles or place forearms on pads.',
      'Bring hands together in front of chest.',
      'Return slowly to initial position.'
    ],
    germanSteps: [
      'Bequem an die Maschine setzen, Rücken flach am Polster.',
      'Griffe greifen oder Unterarme auf die Polster legen.',
      'Die Hände vor der Brust kontrolliert zusammenführen.',
      'Langsam und kontrolliert in die Dehnung zurückführen.'
    ],
    tips: ['Keep shoulders pinned back.', 'Avoid using arm strength solely.'],
    germanTips: ['Schultern fest hinten am Polster belassen.', 'Nicht nur aus der Armkraft ziehen.'],
    secondaryMuscles: ['Front Delts'],
    animationType: 'press'
  },
  {
    id: 'ch10',
    name: 'Dumbbell Pull-overs',
    germanName: 'Überzüge mit Kurzhantel',
    muscleGroup: 'chest',
    difficulty: 'intermediate',
    equipment: 'dumbbell',
    caloriesBurned: 75,
    description: 'Stretches the rib cage, chest, and latissimus simultaneously.',
    germanDescription: 'Dehnt den Brustkorb, die Brustmuskeln und den breiten Rückenmuskel.',
    steps: [
      'Lie across a bench with shoulders on pad, hips off.',
      'Hold one dumbbell with both hands directly above chest.',
      'Lower dumbbell backwards over head in an arc.',
      'Pull back up to vertical.'
    ],
    germanSteps: [
      'Quer über die Bank legen, Schultern auf dem Polster, Hüfte frei.',
      'Eine Kurzhantel mit beiden Händen direkt über der Brust halten.',
      'Die Hantel bogenförmig über den Kopf nach hinten absenken.',
      'Wieder nach oben in die Senkrechte ziehen.'
    ],
    tips: ['Keep a slight bend in your elbows.', 'Lower hips slightly to increase stretch.'],
    germanTips: ['Die Ellbogen leicht gebeugt halten.', 'Hüfte für mehr Dehnung leicht absenken.'],
    secondaryMuscles: ['Lats', 'Serratus'],
    animationType: 'pull'
  },
  {
    id: 'ch11',
    name: 'Chest Dips',
    germanName: 'Brust-Dips',
    muscleGroup: 'chest',
    difficulty: 'advanced',
    equipment: 'bodyweight',
    caloriesBurned: 95,
    description: 'Compound movement performed on bars to tax lower chest and triceps.',
    germanDescription: 'Anspruchsvolle Verbundübung am Barren für untere Brust und Trizeps.',
    steps: [
      'Support body weight on parallel bars.',
      'Lean torso forward slightly and flare elbows outward.',
      'Lower body by bending elbows until shoulder joints stretch.',
      'Push back up forcefully.'
    ],
    germanSteps: [
      'Das Körpergewicht auf parallelen Holmen stützen.',
      'Den Oberkörper leicht nach vorne neigen und Ellbogen ausstellen.',
      'Den Körper absenken, bis eine Dehnung in der Schulter spürbar ist.',
      'Kraftvoll wieder nach oben drücken.'
    ],
    tips: ['Torso lean is essential for chest activation.', 'Warm up shoulders thoroughly.'],
    germanTips: ['Die Vorneigung des Torsos ist entscheidend.', 'Die Schultern gründlich aufwärmen.'],
    secondaryMuscles: ['Triceps', 'Shoulders'],
    animationType: 'push'
  },
  {
    id: 'ch12',
    name: 'Wide Grip Bench Press',
    germanName: 'Breites Bankdrücken',
    muscleGroup: 'chest',
    difficulty: 'intermediate',
    equipment: 'barbell',
    caloriesBurned: 90,
    description: 'Bench press variation that shifts more tension to outer pectorals.',
    germanDescription: 'Bankdrücken mit breiterem Griff zur Betonung der äußeren Brustanteile.',
    steps: [
      'Set up like standard bench press.',
      'Take a wider grip than usual on the bar.',
      'Lower to chest and press up.'
    ],
    germanSteps: [
      'Wie beim Standard-Bankdrücken aufbauen.',
      'Die Hantelstange deutlich breiter greifen als sonst.',
      'Kontrolliert absenken und nach oben drücken.'
    ],
    tips: ['Do not go excessively wide to protect shoulders.', 'Lower with total control.'],
    germanTips: ['Schultern schonen, nicht übertrieben breit greifen.', 'Mit absoluter Kontrolle absenken.'],
    secondaryMuscles: ['Front Delts'],
    animationType: 'push'
  },
  {
    id: 'ch13',
    name: 'Close Grip Bench Press',
    germanName: 'Enges Bankdrücken',
    muscleGroup: 'chest',
    difficulty: 'intermediate',
    equipment: 'barbell',
    caloriesBurned: 85,
    description: 'Shifts tension to inner pectorals and heavily taxes triceps.',
    germanDescription: 'Drückvariante zur gezielten Beanspruchung von Trizeps und innerer Brust.',
    steps: [
      'Lie flat, grip bar shoulder-width or narrower (30cm apart).',
      'Lower the bar to your lower chest, keeping elbows tucked close.',
      'Push the bar back up.'
    ],
    germanSteps: [
      'Flach hinlegen, Stange schulterbreit oder enger (ca. 30cm) greifen.',
      'Die Stange zur unteren Brust führen, Ellbogen eng am Körper.',
      'Die Stange kontrolliert wieder hochdrücken.'
    ],
    tips: ['Keep elbows tucked in.', 'Avoid gripping too close to prevent wrist strain.'],
    germanTips: ['Ellbogen eng am Oberkörper führen.', 'Nicht zu eng greifen, um Handgelenke zu schonen.'],
    secondaryMuscles: ['Triceps', 'Front Delts'],
    animationType: 'push'
  },

  // === BACK (14-26) ===
  {
    id: 'ba1',
    name: 'Deadlift',
    germanName: 'Kreuzheben',
    muscleGroup: 'back',
    difficulty: 'advanced',
    equipment: 'barbell',
    caloriesBurned: 120,
    description: 'The ultimate posterior chain lift, working back, hamstrings, and core.',
    germanDescription: 'Die ultimative Grundübung für die gesamte Rückseite des Körpers.',
    steps: [
      'Stand with feet hip-width under bar, shins close.',
      'Hinge at hips, grip bar with straight arms.',
      'Keep back flat, drive legs into floor to stand up.',
      'Hinge hips back to lower bar under control.'
    ],
    germanSteps: [
      'Hüftbreit unter der Stange stehen, Schienbeine nah an der Stange.',
      'In der Hüfte beugen, Stange mit gestreckten Armen greifen.',
      'Rücken gerade halten, über die Beine kraftvoll aufstehen.',
      'Die Hüfte nach hinten schieben, um das Gewicht kontrolliert abzusetzen.'
    ],
    tips: ['Keep spine perfectly flat.', 'Drive through your heels.'],
    germanTips: ['Wirbelsäule absolut gerade halten.', 'Kraft aus den Fersen generieren.'],
    secondaryMuscles: ['Glutes', 'Hamstrings', 'Core'],
    animationType: 'hinge'
  },
  {
    id: 'ba2',
    name: 'Pull-ups',
    germanName: 'Klimmzüge',
    muscleGroup: 'back',
    difficulty: 'advanced',
    equipment: 'bodyweight',
    caloriesBurned: 100,
    description: 'High-level bodyweight exercise for latissimus width and overall back strength.',
    germanDescription: 'Klassische Klimmzüge im Obergriff für einen breiten V-Rücken.',
    steps: [
      'Hang from bar with hands wider than shoulders (overhand).',
      'Pull shoulders down, drive elbows down to raise body.',
      'Pull chin past bar, then lower slowly.'
    ],
    germanSteps: [
      'An die Klimmzugstange hängen, Griff breiter als schulterbreit (Obergriff).',
      'Schulterblätter nach unten ziehen, Ellbogen nach unten treiben.',
      'Das Kinn über die Stange bringen, dann kontrolliert ablassen.'
    ],
    tips: ['Do not swing your legs.', 'Focus on leading with your chest.'],
    germanTips: ['Keinen Schwung mit den Beinen holen.', 'Die Brust aktiv zur Stange führen.'],
    secondaryMuscles: ['Biceps', 'Upper Back'],
    animationType: 'pull'
  },
  {
    id: 'ba3',
    name: 'Lat Pulldown',
    germanName: 'Latzug am Kabelzug',
    muscleGroup: 'back',
    difficulty: 'beginner',
    equipment: 'cable',
    caloriesBurned: 80,
    description: 'An excellent pull-up alternative targeting the broad latissimus dorsi.',
    germanDescription: 'Hervorragende Klimmzug-Alternative zur gezielten Verbreiterung des Latissimus.',
    steps: [
      'Sit facing machine, secure thighs under pads.',
      'Grip wide bar with overhand grip.',
      'Pull bar down to upper chest, retracting shoulder blades.',
      'Let bar rise under tension.'
    ],
    germanSteps: [
      'Zum Gerät setzen, Oberschenkel unter den Polstern sichern.',
      'Die Latzugstange im weiten Obergriff fassen.',
      'Die Stange zur oberen Brust ziehen, Schulterblätter zusammenziehen.',
      'Die Stange kontrolliert wieder nach oben führen.'
    ],
    tips: ['Do not lean back excessively.', 'Pull with elbows, not hands.'],
    germanTips: ['Nicht übermäßig weit nach hinten lehnen.', 'Aus den Ellbogen ziehen, nicht den Händen.'],
    secondaryMuscles: ['Biceps', 'Rear Delts'],
    animationType: 'pull'
  },
  {
    id: 'ba4',
    name: 'Bent Over Row',
    germanName: 'Langhantelrudern vorgebeugt',
    muscleGroup: 'back',
    difficulty: 'intermediate',
    equipment: 'barbell',
    caloriesBurned: 95,
    description: 'A powerful compound lift for back thickness and strength.',
    germanDescription: 'Effektive Grundübung zum Aufbau eines dichten, starken Rückens.',
    steps: [
      'Hold barbell with overhand grip, bend knees slightly.',
      'Hinge forward at hips until torso is nearly parallel to floor.',
      'Pull barbell to lower abdomen, squeezing shoulder blades.',
      'Lower under control.'
    ],
    germanSteps: [
      'Hantel im Obergriff halten, Knie leicht beugen.',
      'Hüfte nach hinten schieben, Oberkörper fast parallel zum Boden.',
      'Die Stange zum unteren Bauch ziehen, Schulterblätter quetschen.',
      'Gewicht kontrolliert absenken.'
    ],
    tips: ['Keep core braced to protect lower back.', 'Maintain static back position.'],
    germanTips: ['Rumpf stark anspannen zur Entlastung des Rückens.', 'Den Rücken starr in Position halten.'],
    secondaryMuscles: ['Biceps', 'Rear Delts'],
    animationType: 'pull'
  },
  {
    id: 'ba5',
    name: 'One Arm Dumbbell Row',
    germanName: 'Einarmiges KH-Rudern',
    muscleGroup: 'back',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 80,
    description: 'Unilateral row focusing on individual lat development and stretch.',
    germanDescription: 'Einseitiges Rudern zur Behebung von Asymmetrien und Dehnung des Lats.',
    steps: [
      'Place knee and hand of one side on flat bench.',
      'Hold dumbbell in other hand, hanging straight down.',
      'Pull dumbbell up to hip, keeping elbow tucked.',
      'Lower to full stretch.'
    ],
    germanSteps: [
      'Knie und Hand einer Seite auf einer Flachbank absetzen.',
      'Kurzhantel in der anderen Hand gerade nach unten hängen lassen.',
      'Hantel zur Hüfte hochziehen, Ellbogen nah am Körper.',
      'Wieder absenken bis zur vollen Dehnung.'
    ],
    tips: ['Drive elbow high.', 'Do not rotate torso too much.'],
    germanTips: ['Den Ellbogen weit nach oben führen.', 'Den Oberkörper nicht übermäßig rotieren.'],
    secondaryMuscles: ['Biceps', 'Upper Back'],
    animationType: 'pull'
  },
  {
    id: 'ba6',
    name: 'T-Bar Row',
    germanName: 'T-Bar-Rudern',
    muscleGroup: 'back',
    difficulty: 'intermediate',
    equipment: 'machine',
    caloriesBurned: 90,
    description: 'Supported or landmine row targeting middle back thickness.',
    germanDescription: 'Rudern an der T-Stange für fokussierten Aufbau des oberen und mittleren Rückens.',
    steps: [
      'Stand on platform, bend knees and grip handles.',
      'Keep back flat, lift weight up slightly to start.',
      'Pull handles to chest, keeping chest up.',
      'Lower weight slowly.'
    ],
    germanSteps: [
      'Auf die Plattform stellen, Knie beugen und Griffe fassen.',
      'Gerader Rücken, das Gewicht leicht anheben zum Start.',
      'Die Griffe zur Brust ziehen, Brustkorb stolz aufrichten.',
      'Gewicht langsam wieder absenken.'
    ],
    tips: ['Keep spine neutral.', 'Squeeze traps at the top.'],
    germanTips: ['Die Wirbelsäule neutral halten.', 'Trapezmuskel am obersten Punkt anspannen.'],
    secondaryMuscles: ['Biceps', 'Traps'],
    animationType: 'pull'
  },
  {
    id: 'ba7',
    name: 'Seated Cable Row',
    germanName: 'Rudern am Kabelzug sitzend',
    muscleGroup: 'back',
    difficulty: 'beginner',
    equipment: 'cable',
    caloriesBurned: 75,
    description: 'Slightly safer, cable-based row that maintains constant tension on upper back.',
    germanDescription: 'Sichere Kabelübung für gleichmäßigen Widerstand im mittleren Rücken.',
    steps: [
      'Sit at station, feet on platforms, knees slightly bent.',
      'Grip double-D handle, sit tall, extend arms.',
      'Pull handle to lower ribs, retracting shoulders.',
      'Extend arms slowly.'
    ],
    germanSteps: [
      'An das Gerät setzen, Füße aufstützen, Knie leicht gebeugt.',
      'Den engen Parallelgriff fassen, aufrecht sitzen.',
      'Den Griff zu den unteren Rippen ziehen, Schultern nach hinten.',
      'Arme langsam wieder strecken.'
    ],
    tips: ['Avoid excessive rocking back and forth.', 'Keep chest pushed forward.'],
    germanTips: ['Kein übermäßiges Vor- und Zurückwippen.', 'Die Brust stolz nach vorne strecken.'],
    secondaryMuscles: ['Biceps', 'Rear Delts'],
    animationType: 'pull'
  },
  {
    id: 'ba8',
    name: 'Face Pulls',
    germanName: 'Face Pulls',
    muscleGroup: 'shoulders', // can be classified for back / shoulders, let's keep in back
    difficulty: 'beginner',
    equipment: 'cable',
    caloriesBurned: 60,
    description: 'Excellent posture exercise for rear delts, traps, and rotator cuff.',
    germanDescription: 'Hervorragende Haltungsübung für hintere Schulter und oberen Rücken.',
    steps: [
      'Set cable pulley to upper chest height with rope attachment.',
      'Hold rope ends with thumbs pointing back.',
      'Pull rope towards face, flaring elbows and pulling rope ends apart.',
      'Return to starting stretch.'
    ],
    germanSteps: [
      'Den Kabelzug mit Seil auf obere Brusthöhe einstellen.',
      'Das Seil so greifen, dass die Daumen nach hinten zeigen.',
      'Zum Gesicht ziehen, dabei die Ellbogen hochhalten und Enden spreizen.',
      'Kontrolliert zurück in die Dehnung führen.'
    ],
    tips: ['Focus on pulling back with rear shoulders.', 'Use light weight, high reps.'],
    germanTips: ['Fokus auf die Kontraktion der hinteren Schulter.', 'Eher leichtes Gewicht und hohe Wiederholungen.'],
    secondaryMuscles: ['Rear Delts', 'Traps'],
    animationType: 'pull'
  },
  {
    id: 'ba9',
    name: 'Hyperextensions',
    germanName: 'Rückenstrecken am Gerät',
    muscleGroup: 'back',
    difficulty: 'beginner',
    equipment: 'machine',
    caloriesBurned: 65,
    description: 'Strengthens the erector spinae, glutes, and hamstrings.',
    germanDescription: 'Stärkt gezielt den unteren Rückenstrecker sowie das Gesäß.',
    steps: [
      'Position yourself in hyperextension bench, hips snug against pad.',
      'Hinge at waist, lowering torso until vertical.',
      'Engage lower back and glutes to lift torso back to a straight line.'
    ],
    germanSteps: [
      'Auf der Hyperextension-Bank positionieren, Becken am Polster.',
      'In der Hüfte beugen und den Oberkörper nach unten absenken.',
      'Über den unteren Rücken und Po aufrichten, bis eine Linie entsteht.'
    ],
    tips: ['Do not hyperextend (arch) the spine at the top.', 'Move in a slow, controlled manner.'],
    germanTips: ['Am höchsten Punkt nicht überstrecken (Hohlkreuz).', 'Sehr langsam und kontrolliert ausführen.'],
    secondaryMuscles: ['Glutes', 'Hamstrings'],
    animationType: 'hinge'
  },
  {
    id: 'ba10',
    name: 'Straight Arm Pull-overs',
    germanName: 'Überzüge am Kabel (gestreckt)',
    muscleGroup: 'back',
    difficulty: 'intermediate',
    equipment: 'cable',
    caloriesBurned: 70,
    description: 'Isolates the latissimus dorsi by removing bicep flexion.',
    germanDescription: 'Isoliert den Latissimus, da die Armbeugung entfällt.',
    steps: [
      'Stand facing pulley, hold straight bar/rope with arms extended.',
      'Hinge forward slightly at the hips.',
      'Pull bar down to thighs using lats with locked elbows.',
      'Control the return up.'
    ],
    germanSteps: [
      'Zum Seilzug stellen, gerade Stange mit gestreckten Armen halten.',
      'In der Hüfte minimal nach vorne beugen.',
      'Die Stange mit gestreckten Armen zu den Oberschenkeln ziehen.',
      'Langsam wieder nach oben führen.'
    ],
    tips: ['Do not bend elbows.', 'Squeeze lats hard at the bottom.'],
    germanTips: ['Die Ellbogen nicht beugen.', 'Latissimus am tiefsten Punkt stark zusammenpressen.'],
    secondaryMuscles: ['Triceps', 'Serratus'],
    animationType: 'pull'
  },
  {
    id: 'ba11',
    name: 'Chin-ups',
    germanName: 'Klimmzüge im Untergriff',
    muscleGroup: 'back',
    difficulty: 'intermediate',
    equipment: 'bodyweight',
    caloriesBurned: 95,
    description: 'Pull-up variation using an underhand grip to emphasize bicep recruitment.',
    germanDescription: 'Klimmzug-Variante im Kammgriff zur stärkeren Einbindung des Bizeps.',
    steps: [
      'Hang from bar with hands shoulder-width, palms facing you.',
      'Pull yourself up, driving elbows down.',
      'Clear bar with chin, lower slowly.'
    ],
    germanSteps: [
      'Schulterbreit im Untergriff (Handflächen zum Körper) hängen.',
      'Nach oben ziehen, Ellbogen senkrecht nach unten treiben.',
      'Das Kinn über die Stange bringen, langsam absenken.'
    ],
    tips: ['Full range of motion is key.', 'Do not use leg momentum.'],
    germanTips: ['Voller Bewegungsumfang ist entscheidend.', 'Keinen Schwung mit den Beinen holen.'],
    secondaryMuscles: ['Biceps', 'Lats'],
    animationType: 'pull'
  },
  {
    id: 'ba12',
    name: 'Barbell Shrugs',
    germanName: 'Nackenheben mit Langhantel',
    muscleGroup: 'back',
    difficulty: 'beginner',
    equipment: 'barbell',
    caloriesBurned: 65,
    description: 'Isolates upper trapezius for thick neck and upper back look.',
    germanDescription: 'Isoliert den oberen Trapezmuskel für einen massiven Nacken.',
    steps: [
      'Hold barbell in front of thighs with overhand grip.',
      'Elevate shoulders as high as possible towards ears.',
      'Hold brief squeeze, lower slowly.'
    ],
    germanSteps: [
      'Die Hantel im Obergriff vor den Oberschenkeln halten.',
      'Die Schultern so weit wie möglich in Richtung der Ohren heben.',
      'Kurz oben halten, kontrolliert absenken.'
    ],
    tips: ['Do not roll shoulders; lift straight up and down.', 'Keep arms straight.'],
    germanTips: ['Schultern nicht rollen; nur gerade hoch und runter.', 'Arme vollgestreckt lassen.'],
    secondaryMuscles: ['Traps'],
    animationType: 'raise'
  },
  {
    id: 'ba13',
    name: 'Rack Pulls',
    germanName: 'Rack Pulls',
    muscleGroup: 'back',
    difficulty: 'advanced',
    equipment: 'barbell',
    caloriesBurned: 110,
    description: 'Partial range deadlift focused heavily on upper and lower back thickness.',
    germanDescription: 'Kreuzheben ab Kniehöhe für extreme Dichte im oberen Rücken.',
    steps: [
      'Set safety bars in rack to just below/above knees.',
      'Setup like a deadlift, grip bar tightly.',
      'Drive hips forward to stand straight up and lock out.',
      'Lower bar back onto safeties.'
    ],
    germanSteps: [
      'Die Sicherheitsablagen im Power-Rack knapp unter/über Kniehöhe einstellen.',
      'Wie beim Kreuzheben aufstellen, Stange fest greifen.',
      'Die Hüfte nach vorne schieben, um aufrecht zu stehen.',
      'Die Stange kontrolliert auf den Ablagen absetzen.'
    ],
    tips: ['Keep back neutral.', 'Load is typically heavier than deadlifts.'],
    germanTips: ['Rücken absolut neutral halten.', 'Das Gewicht ist meist höher als beim normalen Kreuzheben.'],
    secondaryMuscles: ['Glutes', 'Forearms'],
    animationType: 'hinge'
  },

  // === LEGS (27-42) ===
  {
    id: 'le1',
    name: 'Squats',
    germanName: 'Kniebeugen',
    muscleGroup: 'legs',
    difficulty: 'advanced',
    equipment: 'barbell',
    caloriesBurned: 115,
    description: 'The king of leg exercises, taxing quads, glutes, and full-body stability.',
    germanDescription: 'Der König des Beintrainings für Oberschenkel, Po und Rumpfstabilität.',
    steps: [
      'Rest barbell on upper traps, feet shoulder-width.',
      'Brace core, squat down by hinging hips and bending knees.',
      'Lower until thighs are at least parallel to floor.',
      'Drive through mid-foot to stand up.'
    ],
    germanSteps: [
      'Die Hantel auf dem Nacken ablegen, Füße schulterbreit.',
      'Rumpf anspannen, Knie beugen und Hüfte nach hinten schieben.',
      'Absenken, bis die Oberschenkel mindestens parallel zum Boden sind.',
      'Über den Mittelfuß kraftvoll wieder aufstehen.'
    ],
    tips: ['Keep chest up.', 'Do not let knees cave inward.'],
    germanTips: ['Brustkorb aufgerichtet halten.', 'Knie nicht nach innen knicken lassen.'],
    secondaryMuscles: ['Glutes', 'Core', 'Hamstrings'],
    animationType: 'squat'
  },
  {
    id: 'le2',
    name: 'Leg Press',
    germanName: 'Beinpresse',
    muscleGroup: 'legs',
    difficulty: 'beginner',
    equipment: 'machine',
    caloriesBurned: 85,
    description: 'Machine press that allows heavy leg loading without lower back strain.',
    germanDescription: 'Sicheres Beintraining an der Maschine ohne Belastung des Rückens.',
    steps: [
      'Sit in machine, place feet shoulder-width on sled.',
      'Release safety handles, lower sled under control.',
      'Press sled up forcefully using thighs, but do not lock knees.'
    ],
    germanSteps: [
      'In die Maschine setzen, Füße schulterbreit auf der Platte absetzen.',
      'Sicherheitsriegel lösen, die Plattform kontrolliert absenken.',
      'Die Plattform kraftvoll hochdrücken, Knie nicht ganz durchstrecken.'
    ],
    tips: ['Never lock out knees.', 'Keep lower back glued to seat.'],
    germanTips: ['Knie niemals komplett durchstrecken.', 'Den unteren Rücken fest am Sitz lassen.'],
    secondaryMuscles: ['Glutes', 'Hamstrings'],
    animationType: 'squat'
  },
  {
    id: 'le3',
    name: 'Leg Extensions',
    germanName: 'Beinstrecker Maschine',
    muscleGroup: 'legs',
    difficulty: 'beginner',
    equipment: 'machine',
    caloriesBurned: 60,
    description: 'Isolates the quadriceps for defined teardrop definition.',
    germanDescription: 'Isoliert den Beinstrecker für Definition und Muskelaufbau.',
    steps: [
      'Sit in machine, pad adjusted snug above ankles.',
      'Hold handles for support.',
      'Extend legs upwards fully, squeezing quads.',
      'Lower under control.'
    ],
    germanSteps: [
      'In die Maschine setzen, Polster knapp über den Knöcheln einstellen.',
      'Die Griffe an den Seiten festhalten.',
      'Die Beine komplett nach oben strecken, Oberschenkel anspannen.',
      'Kontrolliert wieder absenken.'
    ],
    tips: ['Hold for 1 sec at peak squeeze.', 'Do not let weights slam.'],
    germanTips: ['Am höchsten Punkt 1 Sekunde anspannen.', 'Das Gewicht nicht zuknallen lassen.'],
    secondaryMuscles: ['None'],
    animationType: 'raise'
  },
  {
    id: 'le4',
    name: 'Leg Curls',
    germanName: 'Beinbeuger Maschine',
    muscleGroup: 'legs',
    difficulty: 'beginner',
    equipment: 'machine',
    caloriesBurned: 60,
    description: 'Isolates the hamstring group (posterior thigh).',
    germanDescription: 'Isoliert den Beinbeuger zur Stärkung der Beinhinterseite.',
    steps: [
      'Lie or sit in machine (depending on model).',
      'Place pad against rear ankles.',
      'Curl legs inward, bringing heels towards glutes.',
      'Return to start.'
    ],
    germanSteps: [
      'In die Maschine legen oder setzen (je nach Modell).',
      'Das Polster an den hinteren Knöcheln platzieren.',
      'Die Beine beugen, die Fersen in Richtung Po führen.',
      'Kontrolliert zurückführen.'
    ],
    tips: ['Keep hips flat against the pad.', 'Avoid using lower back swing.'],
    germanTips: ['Hüfte flach auf dem Polster belassen.', 'Keinen Schwung aus dem unteren Rücken holen.'],
    secondaryMuscles: ['Calves'],
    animationType: 'curl'
  },
  {
    id: 'le5',
    name: 'Romanian Deadlift',
    germanName: 'Rumänisches Kreuzheben',
    muscleGroup: 'legs',
    difficulty: 'intermediate',
    equipment: 'barbell',
    caloriesBurned: 100,
    description: 'Posterior chain builder focusing heavily on hamstring and glute stretch.',
    germanDescription: 'Hervorragende Übung zur Dehnung von Beinbeuger und Gesäß.',
    steps: [
      'Stand with barbell at hip, feet hip-width.',
      'Push hips backwards, lowering bar close to legs.',
      'Maintain flat back and soft knee bend.',
      'Drive hips forward to stand back up.'
    ],
    germanSteps: [
      'Aufrecht stehen mit Hantel an der Hüfte, Füße hüftbreit.',
      'Die Hüfte nach hinten schieben, Hantel eng an den Beinen absenken.',
      'Rücken absolut flach halten, Knie nur minimal beugen.',
      'Die Hüfte wieder nach vorne schieben zum Aufrichten.'
    ],
    tips: ['Go down until you feel deep stretch in hamstrings.', 'Do not bend knees like a squat.'],
    germanTips: ['Absenken, bis eine tiefe Dehnung spürbar ist.', 'Knie nicht beugen wie bei der Kniebeuge.'],
    secondaryMuscles: ['Glutes', 'Lower Back'],
    animationType: 'hinge'
  },
  {
    id: 'le6',
    name: 'Lunges',
    germanName: 'Ausfallschritte',
    muscleGroup: 'legs',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 85,
    description: 'Unilateral leg strength, balance, and coordination builders.',
    germanDescription: 'Einseitige Beinkraft, Balance und Koordination verbessern.',
    steps: [
      'Stand tall holding dumbbells at sides.',
      'Step forward with one leg, lower hips.',
      'Both knees should form 90-degree angles.',
      'Push off front foot to stand back up.'
    ],
    germanSteps: [
      'Aufrecht stehen mit Kurzhanteln in beiden Händen.',
      'Einen großen Schritt nach vorne machen, Hüfte absenken.',
      'Beide Knie sollten ca. einen 90-Grad-Winkel bilden.',
      'Über den vorderen Fuß kraftvoll zurück nach oben stoßen.'
    ],
    tips: ['Keep front knee behind toes.', 'Keep torso upright.'],
    germanTips: ['Das vordere Knie nicht über die Zehenspitzen schieben.', 'Oberkörper aufrecht halten.'],
    secondaryMuscles: ['Glutes', 'Quads'],
    animationType: 'lunges'
  },
  {
    id: 'le7',
    name: 'Bulgarian Split Squats',
    germanName: 'Bulgarische Kniebeugen',
    muscleGroup: 'legs',
    difficulty: 'advanced',
    equipment: 'dumbbell',
    caloriesBurned: 95,
    description: 'Devastating single-leg squat with rear foot elevated.',
    germanDescription: 'Sehr intensive einbeinige Kniebeuge mit erhöhtem Hinterfuß.',
    steps: [
      'Elevate back foot on bench behind you.',
      'Hold dumbbells at sides, step forward with front foot.',
      'Lower hips until front thigh is parallel.',
      'Drive back up.'
    ],
    germanSteps: [
      'Einen Fuß rücklings auf einer Bank ablegen.',
      'Kurzhanteln halten, mit dem Standbein nach vorne treten.',
      'Hüfte absenken, bis der vordere Oberschenkel parallel ist.',
      'Kraftvoll wieder nach oben drücken.'
    ],
    tips: ['Improves asymmetry and balance.', 'Take time to find your footing.'],
    germanTips: ['Beseitigt Asymmetrien und verbessert Balance.', 'Zeit nehmen für sicheren Stand.'],
    secondaryMuscles: ['Glutes', 'Hamstrings'],
    animationType: 'squat'
  },
  {
    id: 'le8',
    name: 'Goblet Squats',
    germanName: 'Goblet Kniebeugen',
    muscleGroup: 'legs',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 80,
    description: 'A superb beginner-friendly front squat holding a single dumbbell vertically.',
    germanDescription: 'Einsteigerfreundliche Kniebeuge mit vor der Brust gehaltener Hantel.',
    steps: [
      'Hold dumbbell vertically against your chest.',
      'Position feet slightly wider than shoulders.',
      'Squat down deep while keeping chest upright.',
      'Push up to start.'
    ],
    germanSteps: [
      'Eine Kurzhantel senkrecht vor der Brust halten.',
      'Die Füße etwas breiter als schulterbreit aufstellen.',
      'Tief in die Hocke gehen, Brust aufrecht lassen.',
      'Sich wieder nach oben drücken.'
    ],
    tips: ['Keep dumbbell close to body.', 'Allow elbows to go inside knees.'],
    germanTips: ['Die Hantel eng am Körper führen.', 'Ellbogen dürfen an den Innenseiten der Knie vorbeigehen.'],
    secondaryMuscles: ['Core', 'Glutes'],
    animationType: 'squat'
  },
  {
    id: 'le9',
    name: 'Standing Calf Raises',
    germanName: 'Wadenheben stehend',
    muscleGroup: 'legs',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 50,
    description: 'Builds size and strength in gastrocnemius (upper calves).',
    germanDescription: 'Trainiert den zweiköpfigen Wadenmuskel im Stehen.',
    steps: [
      'Stand on edge of block, heels hanging off.',
      'Lower heels below toes to stretch.',
      'Push up on balls of feet as high as possible.'
    ],
    germanSteps: [
      'Auf eine Kante stellen, die Fersen hängen frei in der Luft.',
      'Die Fersen für maximale Dehnung tief absenken.',
      'Über die Fußballen so weit wie möglich nach oben drücken.'
    ],
    tips: ['Hold stretch at bottom.', 'Do not use bouncing motion.'],
    germanTips: ['Dehnung am tiefsten Punkt kurz halten.', 'Nicht federn oder wippen.'],
    secondaryMuscles: ['None'],
    animationType: 'raise'
  },
  {
    id: 'le10',
    name: 'Seated Calf Raises',
    germanName: 'Wadenheben sitzend',
    muscleGroup: 'legs',
    difficulty: 'beginner',
    equipment: 'machine',
    caloriesBurned: 50,
    description: 'Builds soleus muscle (lower calves) by keeping knees bent.',
    germanDescription: 'Trainiert den Schollenmuskel der Wade durch angewinkelte Knie.',
    steps: [
      'Sit in machine with pad resting on thighs.',
      'Drop heels to full stretch.',
      'Raise heels as high as possible.'
    ],
    germanSteps: [
      'In das Gerät setzen, Polster liegt auf den Oberschenkeln.',
      'Die Fersen absenken bis zur vollen Dehnung.',
      'Fersen so hoch wie möglich anheben.'
    ],
    tips: ['Keep core stable.', 'Move slowly for maximum recruitment.'],
    germanTips: ['Rumpf stabil halten.', 'Sehr langsame Bewegung für maximalen Muskelreiz.'],
    secondaryMuscles: ['None'],
    animationType: 'raise'
  },
  {
    id: 'le11',
    name: 'Front Squats',
    germanName: 'Frontkniebeugen',
    muscleGroup: 'legs',
    difficulty: 'advanced',
    equipment: 'barbell',
    caloriesBurned: 110,
    description: 'Barbell sits on front of shoulders, moving focus directly to quadriceps.',
    germanDescription: 'Die Langhantel liegt auf der vorderen Schulter für Quad-Fokus.',
    steps: [
      'Rest barbell across front shoulders, cross arms or use clean grip.',
      'Keep elbows high throughout lift.',
      'Squat deep with vertical torso.',
      'Drive back up.'
    ],
    germanSteps: [
      'Die Hantel auf der vorderen Schulter ablegen, Arme kreuzen.',
      'Ellbogen während der gesamten Übung hochhalten.',
      'Tief in die Kniebeuge gehen, Oberkörper aufrecht.',
      'Kraftvoll aufstehen.'
    ],
    tips: ['Keep elbows high to prevent dropping the bar.', 'Requires good wrist mobility.'],
    germanTips: ['Ellbogen permanent hochziehen, damit Stange nicht abrutscht.', 'Erfordert gute Beweglichkeit der Handgelenke.'],
    secondaryMuscles: ['Core', 'Upper Back'],
    animationType: 'squat'
  },
  {
    id: 'le12',
    name: 'Hack Squats',
    germanName: 'Hackenschmidt-Kniebeuge',
    muscleGroup: 'legs',
    difficulty: 'intermediate',
    equipment: 'machine',
    caloriesBurned: 95,
    description: 'Machine-guided squat focusing on quads with reduced lumbar load.',
    germanDescription: 'Geführte Kniebeuge an der Maschine für Beinstrecker-Fokus.',
    steps: [
      'Position back against pad, shoulders under rollers.',
      'Unlock safeties, lower platform by bending knees.',
      'Drive platform up, squeezing thighs.'
    ],
    germanSteps: [
      'Rücken gegen das Polster lehnen, Schultern unter die Rollen.',
      'Sicherung lösen, Plattform durch Beugen der Knie absenken.',
      'Die Plattform kraftvoll nach oben drücken.'
    ],
    tips: ['Set feet higher for more glute activation.', 'Don’t bounce at bottom.'],
    germanTips: ['Füße weiter oben platzieren für mehr Gesäß-Einsatz.', 'Unten nicht federn.'],
    secondaryMuscles: ['Glutes'],
    animationType: 'squat'
  },
  {
    id: 'le13',
    name: 'Box Squats',
    germanName: 'Box-Kniebeugen',
    muscleGroup: 'legs',
    difficulty: 'advanced',
    equipment: 'barbell',
    caloriesBurned: 100,
    description: 'Squat down to sit momentarily on box, breaking eccentric phase to build power.',
    germanDescription: 'Kniebeuge auf eine Kiste/Box zur Steigerung der Explosivkraft.',
    steps: [
      'Set a box behind you at/below parallel height.',
      'Squat down until glutes gently sit on box.',
      'Pause briefly to eliminate momentum, then stand up explosively.'
    ],
    germanSteps: [
      'Eine Box/Bank hinter sich aufstellen.',
      'In die Kniebeuge gehen, bis das Gesäß kurz auf der Kiste aufsetzt.',
      'Kurz stoppen (Spannung halten), dann explosiv aufstehen.'
    ],
    tips: ['Do not slump or relax on the box.', 'Keep core highly active.'],
    germanTips: ['Nicht entspannt auf die Box setzen; Spannung halten.', 'Rumpf extrem anspannen.'],
    secondaryMuscles: ['Glutes', 'Hamstrings'],
    animationType: 'squat'
  },
  {
    id: 'le14',
    name: 'Glute Bridges',
    germanName: 'Glute Bridges',
    muscleGroup: 'legs',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 60,
    description: 'Excellent core and glute developer from floor position.',
    germanDescription: 'Hervorragende Übung zur Aktivierung von Gesäß und Rumpf.',
    steps: [
      'Lie on back, knees bent, feet flat on floor.',
      'Drive hips up, squeezing glutes.',
      'Hold 2 seconds, lower slowly.'
    ],
    germanSteps: [
      'Auf den Rücken legen, Knie gebeugt, Füße flach am Boden.',
      'Die Hüfte nach oben stoßen und den Po fest anspannen.',
      'Oben 2 Sekunden halten, langsam absenken.'
    ],
    tips: ['Do not arch your lower back too much.', 'Push through heels.'],
    germanTips: ['Kein Hohlkreuz machen.', 'Über die Fersen nach oben drücken.'],
    secondaryMuscles: ['Hamstrings', 'Core'],
    animationType: 'hinge'
  },
  {
    id: 'le15',
    name: 'Hip Thrusts',
    germanName: 'Hip Thrusts',
    muscleGroup: 'legs',
    difficulty: 'intermediate',
    equipment: 'barbell',
    caloriesBurned: 90,
    description: 'The premier exercise for maximum gluteus maximus development.',
    germanDescription: 'Die beste Übung für den gezielten Aufbau der Gesäßmuskulatur.',
    steps: [
      'Sit on floor, upper back against bench, pad barbell over hips.',
      'Drive hips up horizontally, keeping chin tucked and shins vertical.',
      'Squeeze glutes fully at top, then lower.'
    ],
    germanSteps: [
      'Auf den Boden setzen, oberer Rücken an der Bank, LH auf der Hüfte ablegen.',
      'Hüfte explosionsartig nach oben drücken, Kinn auf der Brust lassen.',
      'Gesäß am höchsten Punkt fest anspannen, kontrolliert absenken.'
    ],
    tips: ['Keep shins completely vertical at top.', 'Avoid arching lower back.'],
    germanTips: ['Die Schienbeine müssen oben senkrecht stehen.', 'Überstrecken des unteren Rückens vermeiden.'],
    secondaryMuscles: ['Hamstrings'],
    animationType: 'hinge'
  },
  {
    id: 'le16',
    name: 'Step-ups',
    germanName: 'Stufen-Aufsteiger',
    muscleGroup: 'legs',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 80,
    description: 'Unilateral movement utilizing box stepping to challenge balance and leg strength.',
    germanDescription: 'Einseitige Übung auf einer Box zur Förderung von Balance und Kraft.',
    steps: [
      'Hold dumbbells, stand facing a sturdy knee-high box.',
      'Place entire right foot onto box, drive up.',
      'Step up, tap left foot, and step back down.'
    ],
    germanSteps: [
      'Kurzhanteln halten, vor einer stabilen kniehohen Box aufstellen.',
      'Den rechten Fuß komplett auf der Box absetzen, hochdrücken.',
      'Aufsteigen, linken Fuß kurz aufsetzen, kontrolliert absteigen.'
    ],
    tips: ['Do not jump with trailing foot; use front leg only.', 'Step lightly.'],
    germanTips: ['Nicht mit dem hinteren Fuß abspringen; nur Kraft des vorderen nutzen.', 'Leise auftreten.'],
    secondaryMuscles: ['Glutes', 'Calves'],
    animationType: 'lunges'
  },

  // === SHOULDERS (43-53) ===
  {
    id: 'sh1',
    name: 'Overhead Press',
    germanName: 'Schulterdrücken Langhantel',
    muscleGroup: 'shoulders',
    difficulty: 'intermediate',
    equipment: 'barbell',
    caloriesBurned: 90,
    description: 'The ultimate upper body push exercise, building shoulders and triceps.',
    germanDescription: 'Die ultimative Druckübung für massive Schultern und Trizeps im Stehen.',
    steps: [
      'Stand with barbell on upper chest, feet shoulder-width.',
      'Brace core, press bar straight up overhead.',
      'Lean head back slightly to clear bar path.',
      'Lock out at top, lower under control.'
    ],
    germanSteps: [
      'Mit Langhantel auf der oberen Brust stehen, Füße schulterbreit.',
      'Rumpf anspannen, Stange senkrecht über den Kopf drücken.',
      'Den Kopf leicht nach hinten neigen für den Stangenweg.',
      'Oben fixieren, kontrolliert absenken.'
    ],
    tips: ['Do not arch lower back too much.', 'Keep core and glutes squeezed.'],
    germanTips: ['Hohlkreuz unbedingt vermeiden.', 'Rumpf und Po fest anspannen.'],
    secondaryMuscles: ['Triceps', 'Core'],
    animationType: 'press'
  },
  {
    id: 'sh2',
    name: 'Dumbbell Shoulder Press',
    germanName: 'Schulterdrücken Kurzhantel',
    muscleGroup: 'shoulders',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 80,
    description: 'Seated dumbbell press that offers isolated shoulder pressing.',
    germanDescription: 'Sitzendes Schulterdrücken mit Kurzhanteln für freie Bewegungsamplitude.',
    steps: [
      'Sit on upright bench holding dumbbells at shoulders.',
      'Press dumbbells straight up, keeping wrists aligned.',
      'Lower under control to ear level.'
    ],
    germanSteps: [
      'Aufrecht auf die Bank setzen, Kurzhanteln auf Schulterhöhe halten.',
      'Die Hanteln senkrecht nach oben drücken, Handgelenke gerade.',
      'Kontrolliert absenken bis auf Ohrenhöhe.'
    ],
    tips: ['Keep back fully against pad.', 'Do not slam dumbbells at the top.'],
    germanTips: ['Rücken fest am Polster lassen.', 'Hanteln oben nicht zusammenschlagen.'],
    secondaryMuscles: ['Triceps'],
    animationType: 'press'
  },
  {
    id: 'sh3',
    name: 'Lateral Raises',
    germanName: 'Seitheben Kurzhantel',
    muscleGroup: 'shoulders',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 60,
    description: 'Isolates the lateral deltoid for shoulder width and V-taper.',
    germanDescription: 'Isoliert die seitliche Schulter für Breite und V-Form.',
    steps: [
      'Stand holding dumbbells at sides, slight hinge forward.',
      'Raise arms out to sides in an arc with slightly bent elbows.',
      'Raise to shoulder height, then lower slowly.'
    ],
    germanSteps: [
      'Stehen mit KH an den Seiten, minimal nach vorne gebeugt.',
      'Die Arme bogenförmig mit leicht gebeugten Ellbogen zur Seite heben.',
      'Bis auf Schulterhöhe anheben, dann langsam absenken.'
    ],
    tips: ['Lead with the elbows.', 'Do not shrug shoulder traps up.'],
    germanTips: ['Die Ellbogen führen die Bewegung an.', 'Den Nacken nicht anspannen.'],
    secondaryMuscles: ['None'],
    animationType: 'raise'
  },
  {
    id: 'sh4',
    name: 'Front Raises',
    germanName: 'Frontheben Kurzhantel',
    muscleGroup: 'shoulders',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 60,
    description: 'Isolates the anterior deltoid.',
    germanDescription: 'Isoliert den vorderen Anteil des Schultermuskels.',
    steps: [
      'Stand holding dumbbells in front of thighs.',
      'Raise one or both arms forward to shoulder height.',
      'Lower slowly under control.'
    ],
    germanSteps: [
      'Aufrecht stehen, Hanteln vor den Oberschenkeln halten.',
      'Einen oder beide Arme nach vorne auf Schulterhöhe anheben.',
      'Kontrolliert und langsam wieder absenken.'
    ],
    tips: ['Keep torso completely still.', 'Avoid swinging.'],
    germanTips: ['Oberkörper absolut ruhig halten.', 'Keinen Schwung holen.'],
    secondaryMuscles: ['None'],
    animationType: 'raise'
  },
  {
    id: 'sh5',
    name: 'Reverse Flyes',
    germanName: 'Reverse Butterfly',
    muscleGroup: 'shoulders',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 60,
    description: 'Targets rear deltoids to prevent rounded shoulders and balance posture.',
    germanDescription: 'Beansprucht die hinteren Schultern für eine gerade Haltung.',
    steps: [
      'Hinge at hips, chest nearly parallel to floor.',
      'Dumbbells hanging straight down, elbows soft.',
      'Raise dumbbells out to sides, pinching shoulder blades.',
      'Lower slowly.'
    ],
    germanSteps: [
      'Hüfte beugen, Oberkörper fast parallel zum Boden.',
      'Kurzhanteln hängen nach unten, Ellbogen leicht gebeugt.',
      'Die Hanteln zur Seite heben, Schulterblätter zusammenziehen.',
      'Langsam absenken.'
    ],
    tips: ['Focus on pulling with rear delts, not traps.', 'Maintain flat spine.'],
    germanTips: ['Aus der hinteren Schulter ziehen, nicht aus dem Nacken.', 'Rücken gerade halten.'],
    secondaryMuscles: ['Upper Back'],
    animationType: 'pull'
  },
  {
    id: 'sh6',
    name: 'Arnold Press',
    germanName: 'Arnold Schulterdrücken',
    muscleGroup: 'shoulders',
    difficulty: 'intermediate',
    equipment: 'dumbbell',
    caloriesBurned: 85,
    description: 'Shoulder press starting with palms facing in, rotating as you press.',
    germanDescription: 'Drückvariante mit Rotation zur Beanspruchung aller drei Schulterköpfe.',
    steps: [
      'Sit holding dumbbells in front of shoulders, palms facing you.',
      'Press dumbbells up while rotating wrists outwards.',
      'At top, palms face forward.',
      'Reverse rotation as you lower.'
    ],
    germanSteps: [
      'Sitzen, Hanteln auf Schulterhöhe, Handflächen zeigen zum Körper.',
      'Hanteln nach oben drücken, dabei die Handgelenke nach außen drehen.',
      'Am höchsten Punkt zeigen die Handflächen nach vorne.',
      'Die Rotation beim Absenken wieder umkehren.'
    ],
    tips: ['Perform the rotation smoothly.', 'Provides excellent activation.'],
    germanTips: ['Die Rotation flüssig ausführen.', 'Bietet hervorragende Aktivierung.'],
    secondaryMuscles: ['Triceps'],
    animationType: 'press'
  },
  {
    id: 'sh7',
    name: 'Push Press',
    germanName: 'Push Press Schulterdrücken',
    muscleGroup: 'shoulders',
    difficulty: 'advanced',
    equipment: 'barbell',
    caloriesBurned: 110,
    description: 'Overhead press using lower body drive to handle heavier loads.',
    germanDescription: 'Schulterdrücken mit Beinschwung zur Überwindung von Plateaus.',
    steps: [
      'Setup like overhead press.',
      'Perform a shallow dip with knees.',
      'Drive hips up forcefully to push bar overhead.',
      'Lower bar slowly under control to shoulders.'
    ],
    germanSteps: [
      'Wie beim Schulterdrücken aufbauen.',
      'Eine kurze, explosive Kniebeuge (Dip) ausführen.',
      'Die Beinstrecken nutzen, um die Stange nach oben zu stoßen.',
      'Die Stange langsam und kontrolliert auf die Schultern ablassen.'
    ],
    tips: ['Dip should be shallow and fast.', 'Be braced for heavy lowering.'],
    germanTips: ['Der Knie-Dip sollte kurz und extrem schnell sein.', 'Rumpf extrem anspannen beim Absenken.'],
    secondaryMuscles: ['Legs', 'Triceps', 'Core'],
    animationType: 'press'
  },
  {
    id: 'sh8',
    name: 'Upright Rows',
    germanName: 'Aufrechtes Rudern',
    muscleGroup: 'shoulders',
    difficulty: 'intermediate',
    equipment: 'barbell',
    caloriesBurned: 80,
    description: 'Pulls weight vertically to target side delts and upper traps.',
    germanDescription: 'Zieht die Hantel senkrecht hoch zur Beanspruchung von Seitheben und Nacken.',
    steps: [
      'Stand holding barbell in front of thighs.',
      'Pull bar up vertically close to body, elbows leading.',
      'Raise bar to chest level, elbows higher than bar.',
      'Lower slowly.'
    ],
    germanSteps: [
      'Hantel im engen Griff vor den Oberschenkeln halten.',
      'Die Stange eng am Körper senkrecht nach oben ziehen, Ellbogen führen.',
      'Bis auf Brusthöhe ziehen, Ellbogen stehen über der Stange.',
      'Langsam absenken.'
    ],
    tips: ['Keep bar extremely close to body.', 'Avoid if experiencing shoulder pain.'],
    germanTips: ['Die Stange so nah wie möglich am Körper führen.', 'Bei Schulterschmerzen meiden.'],
    secondaryMuscles: ['Traps', 'Biceps'],
    animationType: 'pull'
  },
  {
    id: 'sh9',
    name: 'Behind the Neck Press',
    germanName: 'Nackendrücken',
    muscleGroup: 'shoulders',
    difficulty: 'advanced',
    equipment: 'barbell',
    caloriesBurned: 90,
    description: 'Advanced shoulder press variant requiring great flexibility.',
    germanDescription: 'Schulterdrücken hinter dem Kopf für fortgeschrittene Athleten.',
    steps: [
      'Rest barbell on upper traps (behind neck).',
      'Press barbell straight up overhead.',
      'Lower bar carefully back to shoulders.'
    ],
    germanSteps: [
      'Die Hantel auf dem Nacken ablegen.',
      'Die Stange kontrolliert senkrecht nach oben drücken.',
      'Die Stange vorsichtig zurück in den Nacken absenken.'
    ],
    tips: ['Requires substantial shoulder mobility.', 'Never drop weight quickly.'],
    germanTips: ['Erfordert ein hohes Maß an Schulter-Mobilität.', 'Gewicht niemals schnell fallenlassen.'],
    secondaryMuscles: ['Triceps'],
    animationType: 'press'
  },
  {
    id: 'sh10',
    name: 'Cable Lateral Raises',
    germanName: 'Seitheben am Kabelzug',
    muscleGroup: 'shoulders',
    difficulty: 'beginner',
    equipment: 'cable',
    caloriesBurned: 65,
    description: 'Lateral raise utilizing cables for non-stop lateral head tension.',
    germanDescription: 'Seitheben am Kabel für lückenlosen Widerstand über den gesamten Weg.',
    steps: [
      'Stand beside cable pulley, lower setting.',
      'Hold handle with opposite arm in front/behind body.',
      'Raise arm sideways up to shoulder height.',
      'Lower slowly.'
    ],
    germanSteps: [
      'Seitlich neben den tief eingestellten Kabelzug stellen.',
      'Den Griff mit dem äußeren Arm fassen (Seil läuft vor/hinter dem Körper).',
      'Den Arm seitlich auf Schulterhöhe anheben.',
      'Langsam absenken.'
    ],
    tips: ['Excellent for continuous muscle stimulation.', 'Stand proud.'],
    germanTips: ['Hervorragend für kontinuierliche Muskelreizung.', 'Aufrechte Haltung wahren.'],
    secondaryMuscles: ['None'],
    animationType: 'raise'
  },
  {
    id: 'sh11',
    name: 'Incline Lateral Raises',
    germanName: 'Schrägbank-Seitheben',
    muscleGroup: 'shoulders',
    difficulty: 'intermediate',
    equipment: 'dumbbell',
    caloriesBurned: 65,
    description: 'Lying sideways on an incline bench to hit lateral shoulder at a stretch.',
    germanDescription: 'Seitliches Liegen auf einer Schrägbank zur Dehnung des seitlichen Deltas.',
    steps: [
      'Lie sideways on incline bench (30 deg).',
      'Hold dumbbell in top arm, hanging straight down.',
      'Raise dumbbell up vertically.',
      'Lower under complete control.'
    ],
    germanSteps: [
      'Seitlich auf eine Schrägbank (ca. 30 Grad) legen.',
      'Kurzhantel mit dem oberen Arm greifen, nach unten hängen lassen.',
      'Die Hantel kontrolliert nach oben heben.',
      'Unter vollkommener Kontrolle wieder absenken.'
    ],
    tips: ['Prevents cheating completely.', 'Highly targeted isolation.'],
    germanTips: ['Verhindert Abfälschen vollständig.', 'Extrem präzise Isolation.'],
    secondaryMuscles: ['None'],
    animationType: 'raise'
  },

  // === ARMS (54-69) ===
  {
    id: 'ar1',
    name: 'Barbell Curls',
    germanName: 'Langhantel-Curls',
    muscleGroup: 'arms',
    difficulty: 'beginner',
    equipment: 'barbell',
    caloriesBurned: 70,
    description: 'The fundamental mass builder for biceps.',
    germanDescription: 'Die absolute Grundübung für massiven Bizeps-Aufbau.',
    steps: [
      'Stand tall holding bar in underhand grip, shoulder-width.',
      'Curl the bar up, keeping upper arms fixed to sides.',
      'Squeeze biceps, lower bar under control.'
    ],
    germanSteps: [
      'Aufrecht stehen, Langhantel im schulterbreiten Untergriff halten.',
      'Die Stange hochbeugen, die Oberarme eng am Oberkörper fixieren.',
      'Bizeps maximal anspannen, kontrolliert absenken.'
    ],
    tips: ['Do not swing your lower back.', 'Full extension at bottom.'],
    germanTips: ['Nicht mit dem Rücken schwingen.', 'Am tiefsten Punkt Arm ganz strecken.'],
    secondaryMuscles: ['Forearms'],
    animationType: 'curl'
  },
  {
    id: 'ar2',
    name: 'Dumbbell Bicep Curls',
    germanName: 'Kurzhantel-Curls',
    muscleGroup: 'arms',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 65,
    description: 'Alternating dumbbell curls allowing forearm rotation (supination).',
    germanDescription: 'Abwechselnde Kurzhantel-Curls mit Eindrehung (Supination) für Bizeps-Höhe.',
    steps: [
      'Hold dumbbells at sides, palms facing inward.',
      'Curl dumbbell up, rotating palm upwards as you lift.',
      'Squeeze at top, lower slowly.'
    ],
    germanSteps: [
      'Hanteln an den Seiten halten, Handflächen zeigen zueinander.',
      'Eine Hantel hochheben, dabei die Handfläche nach oben drehen.',
      'Oben anspannen, langsam wieder absenken.'
    ],
    tips: ['Rotate wrist early in movement.', 'Work one arm at a time for concentration.'],
    germanTips: ['Das Handgelenk früh eindrehen.', 'Für maximale Konzentration abwechselnd ausführen.'],
    secondaryMuscles: ['Forearms'],
    animationType: 'curl'
  },
  {
    id: 'ar3',
    name: 'Hammer Curls',
    germanName: 'Hammer-Curls',
    muscleGroup: 'arms',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 65,
    description: 'Neutral grip curl targeting brachialis and brachioradialis (arm thickness).',
    germanDescription: 'Curls im neutralen Griff zur Stärkung von Brachialis und Unterarm.',
    steps: [
      'Hold dumbbells with neutral grip (palms facing each other).',
      'Curl dumbbells up without rotating wrists.',
      'Lower slowly.'
    ],
    germanSteps: [
      'Kurzhanteln im neutralen Griff halten (Handflächen zeigen zueinander).',
      'Hanteln ohne Eindrehung gerade nach oben beugen.',
      'Langsam wieder absenken.'
    ],
    tips: ['Keep thumbs pointing up.', 'Great for forearm strength.'],
    germanTips: ['Die Daumen zeigen währenddessen nach oben.', 'Hervorragend für die Unterarmkraft.'],
    secondaryMuscles: ['Forearms'],
    animationType: 'curl'
  },
  {
    id: 'ar4',
    name: 'Preacher Curls',
    germanName: 'Preacher-Curls an der Bank',
    muscleGroup: 'arms',
    difficulty: 'intermediate',
    equipment: 'barbell',
    caloriesBurned: 65,
    description: 'Using a preacher bench to lock biceps in place, preventing cheating.',
    germanDescription: 'Curls auf einer Schrägablage verhindert jegliche Hilfe aus der Schulter.',
    steps: [
      'Sit on preacher bench, rest arms flat on angled pad.',
      'Grip EZ-bar with underhand grip.',
      'Curl bar up to shoulders, lower down to full extension.'
    ],
    germanSteps: [
      'An die Curl-Bank setzen, Arme flach auf dem Polster ablegen.',
      'Die EZ-Hantelstange im Untergriff fassen.',
      'Die Stange nach oben beugen, vorsichtig bis zur Dehnung absenken.'
    ],
    tips: ['Do not hyperextend elbows at bottom.', 'Focus on bicep isolate.'],
    germanTips: ['Ellbogen am tiefsten Punkt nicht überdehnen.', 'Auf reine Bizeps-Isolation konzentrieren.'],
    secondaryMuscles: ['Forearms'],
    animationType: 'curl'
  },
  {
    id: 'ar5',
    name: 'Concentration Curls',
    germanName: 'Konzentrations-Curls',
    muscleGroup: 'arms',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 60,
    description: 'Seated bicep curl stabilizing the elbow against the inner thigh.',
    germanDescription: 'Sitzende Übung, bei der der Ellbogen am Innenoberschenkel fixiert ist.',
    steps: [
      'Sit on bench, feet wide.',
      'Rest elbow of holding arm against inner thigh.',
      'Curl dumbbell up towards face, lower slowly.'
    ],
    germanSteps: [
      'Auf die Bank setzen, Füße weit aufgestellt.',
      'Den Ellbogen des trainierenden Arms an den Innenoberschenkel legen.',
      'Hantel zum Gesicht beugen, kontrolliert ablassen.'
    ],
    tips: ['Keep upper body still.', 'Focus solely on the peak bicep contraction.'],
    germanTips: ['Den Oberkörper völlig ruhig halten.', 'Sich rein auf die maximale Bizepsanspannung fokussieren.'],
    secondaryMuscles: ['None'],
    animationType: 'curl'
  },
  {
    id: 'ar6',
    name: 'Cable Curls',
    germanName: 'Kabel-Bizepscurls',
    muscleGroup: 'arms',
    difficulty: 'beginner',
    equipment: 'cable',
    caloriesBurned: 65,
    description: 'Continuous cable tension bicep curls.',
    germanDescription: 'Curls am Kabelzug für kontinuierlichen Zugwiderstand.',
    steps: [
      'Stand facing cable pulley at lowest setting, attachment in hands.',
      'Curl bar/rope up to chest, keep elbows locked.',
      'Lower under tension.'
    ],
    germanSteps: [
      'Mit Blick zum Kabelzug (tiefste Stufe) aufstellen, Griff halten.',
      'Den Griff hochbeugen, Ellbogen eng und unbeweglich halten.',
      'Unter permanentem Zug absenken.'
    ],
    tips: ['Keep wrists rigid.', 'Lean back slightly for stability.'],
    germanTips: ['Handgelenke gerade lassen.', 'Für stabilen Stand minimal zurücklehnen.'],
    secondaryMuscles: ['Forearms'],
    animationType: 'curl'
  },
  {
    id: 'ar7',
    name: 'Incline Dumbbell Curls',
    germanName: 'Schrägbank-Bizepscurls',
    muscleGroup: 'arms',
    difficulty: 'intermediate',
    equipment: 'dumbbell',
    caloriesBurned: 70,
    description: 'Seated incline curls that stretch the long head of the bicep fully.',
    germanDescription: 'Sitzende Curls zur extremen Dehnung des langen Bizepskopfes.',
    steps: [
      'Sit on bench set to 45 degree incline.',
      'Let arms hang straight down behind shoulders.',
      'Curl dumbbells up while keeping elbows locked in space.',
      'Lower slowly.'
    ],
    germanSteps: [
      'Auf eine Bank mit ca. 45 Grad Neigung setzen.',
      'Die Arme senkrecht nach hinten/unten hängen lassen.',
      'Die Hanteln hochbeugen, Ellbogen im Raum unbeweglich lassen.',
      'Langsam absenken.'
    ],
    tips: ['Amazing stretch; do not swing.', 'Keep head on bench.'],
    germanTips: ['Enorme Dehnung; kein Schwingen.', 'Den Kopf auf der Bank abgelegt lassen.'],
    secondaryMuscles: ['Forearms'],
    animationType: 'curl'
  },
  {
    id: 'ar8',
    name: 'Tricep Pushdowns',
    germanName: 'Trizepsdrücken am Kabel',
    muscleGroup: 'arms',
    difficulty: 'beginner',
    equipment: 'cable',
    caloriesBurned: 70,
    description: 'Fundamental tricep exercise using high cable rope or bar.',
    germanDescription: 'Die Standardübung für den Trizeps am hohen Kabelzug.',
    steps: [
      'Stand facing high pulley, grab rope/bar with overhand grip.',
      'Pin elbows to ribs, bend arms to 90 degrees.',
      'Push attachment down to thighs, spreading rope at bottom.',
      'Return up slowly.'
    ],
    germanSteps: [
      'Mit Blick zum hohen Kabelzug stehen, Seil/Stange greifen.',
      'Ellbogen an den Rippen fixieren, Arme auf 90 Grad beugen.',
      'Den Griff nach unten drücken, Seil unten spreizen.',
      'Langsam wieder nach oben führen.'
    ],
    tips: ['Lock elbows in place.', 'Focus on triceps squeeze.'],
    germanTips: ['Die Ellbogen unbeweglich am Körper lassen.', 'Trizeps unten fest anspannen.'],
    secondaryMuscles: ['None'],
    animationType: 'press'
  },
  {
    id: 'ar9',
    name: 'Overhead Tricep Extension',
    germanName: 'Überkopf-Trizepsdrücken',
    muscleGroup: 'arms',
    difficulty: 'intermediate',
    equipment: 'dumbbell',
    caloriesBurned: 70,
    description: 'Overhead extension targeting the long head of the tricep.',
    germanDescription: 'Überkopf-Übung zur maximalen Dehnung des langen Trizepskopfes.',
    steps: [
      'Sit or stand, hold dumbbell with both hands overhead (diamond grip).',
      'Lower dumbbell slowly behind your neck, bending elbows.',
      'Keep elbows pointing forward, press back up.'
    ],
    germanSteps: [
      'Sitzen oder stehen, Kurzhantel mit beiden Händen über Kopf halten.',
      'Die Hantel langsam hinter den Nacken absenken, Ellbogen beugen.',
      'Ellbogen zeigen nach vorne, Hantel kraftvoll hochdrücken.'
    ],
    tips: ['Do not flare elbows outward too much.', 'Keep spine upright.'],
    germanTips: ['Die Ellbogen nicht zu weit nach außen ausstellen.', 'Die Wirbelsäule gerade halten.'],
    secondaryMuscles: ['Core'],
    animationType: 'press'
  },
  {
    id: 'ar10',
    name: 'Skull Crushers',
    germanName: 'Stirndrücken / Skull Crusher',
    muscleGroup: 'arms',
    difficulty: 'intermediate',
    equipment: 'barbell',
    caloriesBurned: 80,
    description: 'Classic lying tricep extension using EZ-bar.',
    germanDescription: 'Die klassische liegende Trizepsstreckung mit der EZ-Stange.',
    steps: [
      'Lie on flat bench, extend EZ-bar above forehead.',
      'Bend elbows to lower bar towards forehead/behind head.',
      'Push bar back up by extending elbows.'
    ],
    germanSteps: [
      'Auf die Flachbank legen, EZ-Stange senkrecht über der Stirn halten.',
      'Nur die Ellbogen beugen, um Stange zur Stirn/hinter den Kopf zu führen.',
      'Die Stange durch Strecken der Ellbogen wieder nach oben drücken.'
    ],
    tips: ['Keep upper arms vertical and completely still.', 'Go slowly to avoid forehead contact.'],
    germanTips: ['Die Oberarme senkrecht und vollkommen ruhig halten.', 'Sehr langsam ausführen, um Verletzungen zu meiden.'],
    secondaryMuscles: ['Forearms'],
    animationType: 'press'
  },
  {
    id: 'ar11',
    name: 'Tricep Dips',
    germanName: 'Trizeps-Dips an der Bank',
    muscleGroup: 'arms',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 75,
    description: 'Lifting bodyweight with hands placed on bench behind.',
    germanDescription: 'Eigengewichtsübung an einer Bank für Trizeps und vordere Schulter.',
    steps: [
      'Place hands on edge of bench behind you, feet extended on floor.',
      'Lower body by bending elbows to 90 degrees.',
      'Push through palms to extend arms.'
    ],
    germanSteps: [
      'Die Hände rücklings auf eine Bankkante legen, Beine ausstrecken.',
      'Den Körper durch Beugen der Ellbogen auf 90 Grad absenken.',
      'Über die Handflächen kraftvoll nach oben drücken.'
    ],
    tips: ['Keep hips close to the bench.', 'Keep chest open.'],
    germanTips: ['Die Hüfte nah an der Bank führen.', 'Brustkorb geöffnet lassen.'],
    secondaryMuscles: ['Chest', 'Shoulders'],
    animationType: 'push'
  },
  {
    id: 'ar12',
    name: 'Diamond Push-ups',
    germanName: 'Diamant-Liegestütze',
    muscleGroup: 'arms',
    difficulty: 'advanced',
    equipment: 'bodyweight',
    caloriesBurned: 85,
    description: 'Push-up with index fingers and thumbs forming a diamond, taxing triceps.',
    germanDescription: 'Liegestütz mit eng zusammengeführten Händen zur Trizeps-Fokussierung.',
    steps: [
      'Assume high plank, hands close forming a diamond with thumbs and pointers.',
      'Lower chest to touch hands.',
      'Push back up with triceps.'
    ],
    germanSteps: [
      'In Liegestützposition gehen, Hände berühren sich (Daumen & Zeigefinger bilden Raute).',
      'Die Brust absenken, bis sie die Hände leicht berührt.',
      'Kraftvoll aus dem Trizeps wieder nach oben stoßen.'
    ],
    tips: ['Engage full core.', 'Keep elbows tucked tightly to sides.'],
    germanTips: ['Den gesamten Rumpf anspannen.', 'Die Ellbogen eng am Körper halten.'],
    secondaryMuscles: ['Chest', 'Core'],
    animationType: 'push'
  },
  {
    id: 'ar13',
    name: 'Dumbbell Kickbacks',
    germanName: 'Trizeps-Kickbacks KH',
    muscleGroup: 'arms',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 60,
    description: 'Isolates the triceps by extending arm backwards from hinged torso.',
    germanDescription: 'Isoliert den Trizeps durch Streckung des Arms nach hinten.',
    steps: [
      'Hinge forward, hold upper arm parallel to torso.',
      'Keep elbow pinned, extend arm straight backward.',
      'Squeeze tricep, return under control.'
    ],
    germanSteps: [
      'Vorneigen, Oberarm parallel zum Oberkörper nach hinten anwinkeln.',
      'Den Ellbogen starr halten, den Unterarm nach hinten ausstrecken.',
      'Trizeps kurz anspannen, kontrolliert zurückführen.'
    ],
    tips: ['Do not let elbow drop.', 'Control the return phase.'],
    germanTips: ['Den Ellbogen währenddessen nicht absenken lassen.', 'Die Rückführungsphase bewusst kontrollieren.'],
    secondaryMuscles: ['None'],
    animationType: 'press'
  },
  {
    id: 'ar14',
    name: 'Wrist Curls',
    germanName: 'Unterarm-Handgelenkcurls',
    muscleGroup: 'arms',
    difficulty: 'beginner',
    equipment: 'barbell',
    caloriesBurned: 45,
    description: 'Isolates wrist flexors for massive grip strength and forearms.',
    germanDescription: 'Isoliert die Handgelenkbeuger für Griffkraft und Unterarmdicke.',
    steps: [
      'Rest forearms on bench, holding bar with underhand grip (palms up).',
      'Let wrists hang off the edge, lower bar down.',
      'Curl wrists upwards, squeezing forearms.'
    ],
    germanSteps: [
      'Unterarme auf eine Bank legen, Stange im Untergriff halten.',
      'Handgelenke über die Kante hängen lassen, Stange abrollen.',
      'Die Handgelenke nach oben beugen, Unterarme quetschen.'
    ],
    tips: ['Keep forearms flat.', 'Squeeze hard at the top.'],
    germanTips: ['Unterarme flach auf der Bank belassen.', 'Oben fest anspannen.'],
    secondaryMuscles: ['None'],
    animationType: 'curl'
  },
  {
    id: 'ar15',
    name: 'Reverse Wrist Curls',
    germanName: 'Revers-Handgelenkcurls',
    muscleGroup: 'arms',
    difficulty: 'beginner',
    equipment: 'barbell',
    caloriesBurned: 45,
    description: 'Isolates wrist extensors on top of the forearms.',
    germanDescription: 'Isoliert die Handgelenkstrecker auf der Unterarmoberseite.',
    steps: [
      'Rest forearms on bench, palms down holding bar.',
      'Lower wrists down.',
      'Curl wrists up towards face.'
    ],
    germanSteps: [
      'Unterarme auf die Bank legen, Handflächen zeigen nach unten.',
      'Die Handgelenke nach unten absenken.',
      'Die Handgelenke nach oben in Richtung Gesicht beugen.'
    ],
    tips: ['Move only the wrists.', 'Use light weight.'],
    germanTips: ['Ausschließlich die Handgelenke bewegen.', 'Eher leichtes Gewicht nutzen.'],
    secondaryMuscles: ['None'],
    animationType: 'curl'
  },
  {
    id: 'ar16',
    name: 'Spider Curls',
    germanName: 'Spider-Curls',
    muscleGroup: 'arms',
    difficulty: 'intermediate',
    equipment: 'barbell',
    caloriesBurned: 70,
    description: 'Lying chest down on incline bench to let arms hang, isolating biceps.',
    germanDescription: 'Auf dem Bauch auf einer Schrägbank liegen und Arme hängen lassen.',
    steps: [
      'Lie chest-down on 30-45 deg incline bench.',
      'Let arms hang straight down holding barbell.',
      'Curl the bar up without moving elbows.',
      'Lower slowly.'
    ],
    germanSteps: [
      'Bauchlings auf eine schräge Bank (30-45 Grad) legen.',
      'Die Arme senkrecht nach unten hängen lassen, Hantel halten.',
      'Die Hantel nach oben beugen, ohne die Ellbogen zu bewegen.',
      'Langsam wieder absenken.'
    ],
    tips: ['Strict isolation; do not let shoulders roll.', 'Focus on bicep peak.'],
    germanTips: ['Strikte Isolation; Schultern nicht nach vorne rollen.', 'Fokus auf Bizeps-Spitze.'],
    secondaryMuscles: ['Forearms'],
    animationType: 'curl'
  },

  // === CORE (70-82) ===
  {
    id: 'co1',
    name: 'Crunches',
    germanName: 'Crunches / Bauchpressen',
    muscleGroup: 'core',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 55,
    description: 'The standard abdominal isolation movement.',
    germanDescription: 'Die klassische Isolationsübung für den geraden Bauchmuskel.',
    steps: [
      'Lie on back, knees bent, feet flat on floor.',
      'Place hands lightly behind ears.',
      'Contract abs to lift shoulders off the floor.',
      'Lower slowly, keeping tension.'
    ],
    germanSteps: [
      'Auf den Rücken legen, Knie angewinkelt, Füße flach.',
      'Die Hände locker an die Schläfen/hinter die Ohren legen.',
      'Bauchmuskeln anspannen, um die Schulterblätter anzuheben.',
      'Langsam absenken, Spannung halten.'
    ],
    tips: ['Do not pull your neck with hands.', 'Squeeze abs at the top.'],
    germanTips: ['Nicht mit den Händen am Nacken ziehen.', 'Bauch oben fest zusammenziehen.'],
    secondaryMuscles: ['None'],
    animationType: 'crunch'
  },
  {
    id: 'co2',
    name: 'Hanging Leg Raises',
    germanName: 'Hängendes Beinheben',
    muscleGroup: 'core',
    difficulty: 'advanced',
    equipment: 'bodyweight',
    caloriesBurned: 85,
    description: 'High-level lower ab builder hanging from pull-up bar.',
    germanDescription: 'Sehr effektive Übung für die untere Bauchmuskulatur an der Stange.',
    steps: [
      'Hang from pull-up bar, body straight.',
      'Raise straight legs up to 90 degrees.',
      'Lower slowly under control.'
    ],
    germanSteps: [
      'An eine Klimmzugstange hängen, Körper gestreckt.',
      'Die gestreckten Beine bis in die Waagerechte anheben.',
      'Langsam und absolut kontrolliert wieder ablassen.'
    ],
    tips: ['Avoid swinging back and forth.', 'If too difficult, perform with bent knees.'],
    germanTips: ['Pendeln und Schwingen unbedingt vermeiden.', 'Bei Bedarf Knie anwinkeln (Knieheben).'],
    secondaryMuscles: ['Hip Flexors'],
    animationType: 'raise'
  },
  {
    id: 'co3',
    name: 'Plank',
    germanName: 'Plank / Unterarmstütz',
    muscleGroup: 'core',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 60,
    description: 'Isomeric hold establishing massive deep core stability.',
    germanDescription: 'Isometrischer Unterarmstütz zur Stärkung der tiefen Rumpfmuskulatur.',
    steps: [
      'Rest on forearms and toes, body forming a straight line.',
      'Squeeze core, glutes, and thighs.',
      'Hold position statically while breathing.'
    ],
    germanSteps: [
      'Auf Unterarmen und Zehenspitzen stützen, Körper in gerader Linie.',
      'Rumpf, Gesäß und Oberschenkel maximal anspannen.',
      'Die Position starr halten und gleichmäßig weiteratmen.'
    ],
    tips: ['Do not let hips sag or hike.', 'Keep shoulders stacked over elbows.'],
    germanTips: ['Hüfte nicht durchhängen lassen oder nach oben schieben.', 'Schultern senkrecht über den Ellbogen.'],
    secondaryMuscles: ['Shoulders', 'Glutes'],
    animationType: 'plank'
  },
  {
    id: 'co4',
    name: 'Russian Twists',
    germanName: 'Russian Twists',
    muscleGroup: 'core',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 65,
    description: 'Targets obliques with twisting abdominal motion.',
    germanDescription: 'Sitzendes Eindrehen zur Stärkung der schrägen Bauchmuskulatur.',
    steps: [
      'Sit on floor, lean back slightly, feet elevated.',
      'Clasp hands together in front.',
      'Rotate torso side to side, touching ground.'
    ],
    germanSteps: [
      'Auf den Boden setzen, leicht nach hinten lehnen, Füße anheben.',
      'Die Hände vor dem Oberkörper zusammenführen.',
      'Den Rumpf abwechselnd nach links und rechts drehen und Boden berühren.'
    ],
    tips: ['Rotate with rib cage, not just arms.', 'Keep spine long and straight.'],
    germanTips: ['Aus dem Rippenkorb drehen, nicht nur mit den Armen.', 'Wirbelsäule gestreckt halten.'],
    secondaryMuscles: ['Obliques'],
    animationType: 'crunch'
  },
  {
    id: 'co5',
    name: 'Bicycle Crunches',
    germanName: 'Fahrrad-Crunches',
    muscleGroup: 'core',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 70,
    description: 'Highly effective dynamic ab crunch involving twisting leg extension.',
    germanDescription: 'Sehr effektive Bauchübung mit Drehbewegung und Beinstreckung.',
    steps: [
      'Lie on back, hands behind head.',
      'Bring right elbow and left knee together while extending right leg.',
      'Alternate sides dynamically, mimics pedaling.'
    ],
    germanSteps: [
      'Auf den Rücken legen, Hände an den Kopf.',
      'Rechten Ellbogen und linkes Knie zusammenführen, rechtes Bein strecken.',
      'Die Seiten flüssig und dynamisch abwechseln.'
    ],
    tips: ['Perform with control, not speed.', 'Keep shoulder blades off floor.'],
    germanTips: ['Kontrolliert ausführen, nicht zu schnell.', 'Schulterblätter permanent angehoben lassen.'],
    secondaryMuscles: ['Obliques'],
    animationType: 'crunch'
  },
  {
    id: 'co6',
    name: 'Ab Wheel Rollouts',
    germanName: 'Ab-Wheel Rollout',
    muscleGroup: 'core',
    difficulty: 'advanced',
    equipment: 'bodyweight',
    caloriesBurned: 90,
    description: 'Intense anti-extension core exercise rolling forward.',
    germanDescription: 'Sehr intensives Rumpftraining gegen die Überstreckung der Wirbelsäule.',
    steps: [
      'Kneel on floor, hold handles of ab wheel.',
      'Roll wheel forward, extending body straight.',
      'Engage abs to pull wheel back under you.'
    ],
    germanSteps: [
      'Auf die Knie setzen, die Griffe des Ab-Wheels greifen.',
      'Das Rad langsam nach vorne rollen, Körper weit strecken.',
      'Über die Bauchmuskeln das Rad zurück unter den Körper ziehen.'
    ],
    tips: ['Do not let lower back arch/sag.', 'Go only as far as you can control.'],
    germanTips: ['Kein Hohlkreuz zulassen.', 'Nur so weit rollen, wie man die Spannung halten kann.'],
    secondaryMuscles: ['Lats', 'Shoulders'],
    animationType: 'plank'
  },
  {
    id: 'co7',
    name: 'Cable Crunches',
    germanName: 'Kabel-Crunches kniend',
    muscleGroup: 'core',
    difficulty: 'intermediate',
    equipment: 'cable',
    caloriesBurned: 70,
    description: 'Weighable crunching movement to build abdominal thickness.',
    germanDescription: 'Kniendes Bauchpressen am Kabelzug für regulierbaren Widerstand.',
    steps: [
      'Kneel facing pulley, hold rope attachment behind neck.',
      'Hinge at hips, contract abs to pull elbows down towards thighs.',
      'Squeeze, return slowly.'
    ],
    germanSteps: [
      'Mit dem Gesicht zum Kabelzug knien, Seil hinter dem Nacken halten.',
      'In der Hüfte leicht beugen, Bauch anspannen und Ellbogen zum Boden ziehen.',
      'Unten quetschen, kontrolliert aufrichten.'
    ],
    tips: ['Crunch with abs, do not pull with arms/hip flexors.', 'Exhale completely at the bottom.'],
    germanTips: ['Aus dem Bauch einrollen, nicht mit Armen oder Hüftbeuger ziehen.', 'Unten komplett ausatmen.'],
    secondaryMuscles: ['None'],
    animationType: 'crunch'
  },
  {
    id: 'co8',
    name: 'Side Plank',
    germanName: 'Seitstütz / Side Plank',
    muscleGroup: 'core',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 55,
    description: 'Isolate deep lateral core muscles and obliques.',
    germanDescription: 'Isoliert die seitliche Rumpf- und Bauchmuskulatur.',
    steps: [
      'Lie sideways, support weight on one forearm and stacked feet.',
      'Lift hips to form straight line head to toe.',
      'Hold position statically.'
    ],
    germanSteps: [
      'Seitlich auf den Unterarm stützen, Füße liegen übereinander.',
      'Die Hüfte anheben, sodass der Körper eine gerade Linie bildet.',
      'Die Position starr halten.'
    ],
    tips: ['Keep shoulder active; do not sink into joint.', 'Keep hips high.'],
    germanTips: ['Schulter aktiv herausdrücken; nicht einsinken.', 'Hüfte hochziehen.'],
    secondaryMuscles: ['Obliques', 'Shoulders'],
    animationType: 'plank'
  },
  {
    id: 'co9',
    name: 'Leg Raises',
    germanName: 'Beinheben im Liegen',
    muscleGroup: 'core',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 60,
    description: 'Lying leg raises targeting the lower abdominals.',
    germanDescription: 'Beinheben im Liegen zur gezielten Kräftigung der unteren Bauchmuskeln.',
    steps: [
      'Lie flat on back, hands under hips for back support.',
      'Keep legs straight, lift them to vertical.',
      'Lower legs slowly to just above floor.'
    ],
    germanSteps: [
      'Flach auf den Rücken legen, Hände unter das Gesäß legen.',
      'Die Beine gestreckt nach oben in die Senkrechte führen.',
      'Die Beine kontrolliert absenken bis knapp über dem Boden.'
    ],
    tips: ['Keep lower back pressed into floor.', 'Do not use speed; control is everything.'],
    germanTips: ['Den unteren Rücken fest in den Boden pressen.', 'Keine hektischen Bewegungen; Kontrolle zählt.'],
    secondaryMuscles: ['Hip Flexors'],
    animationType: 'raise'
  },
  {
    id: 'co10',
    name: 'Flutter Kicks',
    germanName: 'Flutter Kicks',
    muscleGroup: 'core',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 65,
    description: 'Rapid up-and-down leg flutter targeting lower abs and endurance.',
    germanDescription: 'Schnelle Auf- und Abbewegungen der Beine für Bauchmuskel-Ausdauer.',
    steps: [
      'Lie on back, shoulders slightly elevated.',
      'Raise feet 15cm off floor.',
      'Flutter feet up and down alternately in a fast, controlled rhythm.'
    ],
    germanSteps: [
      'Auf den Rücken legen, Schultern leicht anheben.',
      'Füße ca. 15cm vom Boden anheben.',
      'Füße abwechselnd in schnellem Rhythmus auf und ab bewegen.'
    ],
    tips: ['Keep abs under constant tension.', 'Ensure lower back stays on floor.'],
    germanTips: ['Bauch permanent unter Spannung halten.', 'Sicherstellen, dass der untere Rücken aufliegt.'],
    secondaryMuscles: ['Hip Flexors'],
    animationType: 'raise'
  },
  {
    id: 'co11',
    name: 'Mountain Climbers',
    germanName: 'Mountain Climber',
    muscleGroup: 'core',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 90,
    description: 'High-intensity dynamic core and cardio builder from plank.',
    germanDescription: 'Dynamische Core- und Ausdauerübung in Liegestützposition.',
    steps: [
      'Start in high plank position.',
      'Drive one knee under chest, then switch quickly to other.',
      'Alternate legs rapidly as if running.'
    ],
    germanSteps: [
      'In hoher Liegestützposition starten.',
      'Ein Knie explosionsartig zur Brust ziehen, dann schnell wechseln.',
      'Die Beine im Laufschritt flüssig abwechseln.'
    ],
    tips: ['Keep hips level.', 'Engage abs heavily.'],
    germanTips: ['Hüfte auf einer Höhe belassen.', 'Bauch intensiv anspannen.'],
    secondaryMuscles: ['Shoulders', 'Cardio'],
    animationType: 'plank'
  },
  {
    id: 'co12',
    name: 'V-Ups',
    germanName: 'Klappmesser / V-Ups',
    muscleGroup: 'core',
    difficulty: 'advanced',
    equipment: 'bodyweight',
    caloriesBurned: 85,
    description: 'Abdominal fold bringing torso and straight legs together simultaneously.',
    germanDescription: 'Gleichzeitiges Zusammenführen von Oberkörper und Beinen zur V-Form.',
    steps: [
      'Lie flat on back, arms extended overhead.',
      'Engage abs to lift torso and straight legs together to meet in middle.',
      'Lower under complete control.'
    ],
    germanSteps: [
      'Flach auf den Rücken legen, Arme über Kopf gestreckt.',
      'Oberkörper und gestreckte Beine gleichzeitig anheben, Hände berühren Füße.',
      'Unter vollständiger Kontrolle kontrolliert absenken.'
    ],
    tips: ['Move with synchronicity.', 'Avoid swinging.'],
    germanTips: ['Synchronisierte, gleichmäßige Bewegung.', 'Keinen unkontrollierten Schwung holen.'],
    secondaryMuscles: ['Hip Flexors'],
    animationType: 'crunch'
  },
  {
    id: 'co13',
    name: 'Cable Woodchoppers',
    germanName: 'Holzhacker am Kabel',
    muscleGroup: 'core',
    difficulty: 'intermediate',
    equipment: 'cable',
    caloriesBurned: 75,
    description: 'Rotational movement strengthening obliques and rotational power.',
    germanDescription: 'Rotationsbewegung am Kabel zur Stärkung der schrägen Rumpfmuskeln.',
    steps: [
      'Stand sideways to cable pulley set to high.',
      'Grip handle with both hands, arms extended.',
      'Pull handle diagonally down across body, pivoting back foot.'
    ],
    germanSteps: [
      'Seitlich zum hoch eingestellten Kabelzug hinstellen.',
      'Den Griff mit beiden Händen greifen, Arme ausgestreckt.',
      'Den Griff diagonal nach unten über den Körper ziehen.'
    ],
    tips: ['Rotate with trunk, not arms.', 'Engage hips in pivot.'],
    germanTips: ['Aus dem Rumpf heraus rotieren, nicht aus den Armen.', 'Hüfte aktiv mitdrehen.'],
    secondaryMuscles: ['Obliques', 'Shoulders'],
    animationType: 'pull'
  },

  // === FITNESS / FUNCTIONAL / FULLBODY (83-100) ===
  {
    id: 'fu1',
    name: 'Farmers Walk',
    germanName: 'Farmer’s Walk',
    muscleGroup: 'fullbody',
    difficulty: 'beginner',
    equipment: 'dumbbell',
    caloriesBurned: 95,
    description: 'Carrying heavy dumbbells to tax grip, traps, and core stability.',
    germanDescription: 'Schweres Tragen von Hanteln zur Stärkung von Griffkraft, Nacken und Rumpf.',
    steps: [
      'Deadlift heavy dumbbells into hands at sides.',
      'Walk forward with short, quick, deliberate steps.',
      'Keep back flat and shoulders retracted.'
    ],
    germanSteps: [
      'Schwere Kurzhanteln vom Boden aufheben.',
      'Mit kurzen, schnellen und bewussten Schritten geradeaus gehen.',
      'Rücken gerade und Schultern aufrecht zurückgezogen halten.'
    ],
    tips: ['Keep shoulder blades squeezed.', 'Incredible trap and grip builder.'],
    germanTips: ['Schulterblätter leicht zusammengezogen halten.', 'Hervorragend für Nacken- und Griffkraft.'],
    secondaryMuscles: ['Forearms', 'Traps', 'Core'],
    animationType: 'plank'
  },
  {
    id: 'fu2',
    name: 'Kettlebell Swings',
    germanName: 'Kettlebell Swings',
    muscleGroup: 'fullbody',
    difficulty: 'intermediate',
    equipment: 'kettlebell',
    caloriesBurned: 110,
    description: 'Ballistic posterior chain powerhouse exercise.',
    germanDescription: 'Ballistische Hüftstreckübung zur Stärkung der gesamten Rückseite.',
    steps: [
      'Stand feet wide, kettlebell slightly ahead.',
      'Hinge back, grab bell, hike it back between thighs.',
      'Drive hips forward powerfully, swinging bell to shoulder height.'
    ],
    germanSteps: [
      'Breitbeinig aufstellen, Kettlebell ein Stück vor sich.',
      'Hüfte beugen, Kettlebell greifen, nach hinten zwischen die Beine führen.',
      'Hüfte explosiv nach vorne strecken, Kugel bis auf Schulterhöhe schwingen.'
    ],
    tips: ['Do not lift with arms; drive with hips.', 'Maintain flat back.'],
    germanTips: ['Nicht mit den Armen heben; nur über die Hüftstreckung arbeiten.', 'Rücken gerade halten.'],
    secondaryMuscles: ['Hamstrings', 'Glutes', 'Lower Back'],
    animationType: 'hinge'
  },
  {
    id: 'fu3',
    name: 'Burpees',
    germanName: 'Burpees',
    muscleGroup: 'fullbody',
    difficulty: 'advanced',
    equipment: 'bodyweight',
    caloriesBurned: 130,
    description: 'Full-body cardiovascular calisthenics powerhouse.',
    germanDescription: 'Eigengewichtsübung für extreme kardiovaskuläre Belastung.',
    steps: [
      'Stand tall, drop into squat, place hands on floor.',
      'Kick feet back into high plank, lower chest to floor.',
      'Perform push-up, jump feet forward, jump up overhead.'
    ],
    germanSteps: [
      'Aufrecht stehen, in die Kniebeuge gehen, Hände aufsetzen.',
      'Füße nach hinten in Liegestütz werfen, Brust zum Boden absenken.',
      'Wieder hochdrücken, Füße nach vorne springen, Strecksprung nach oben.'
    ],
    tips: ['Maintain fluid pace.', 'Keep core tight during plank phase.'],
    germanTips: ['Gleichmäßiges Tempo wählen.', 'In der Plankphase Rumpf stabil halten.'],
    secondaryMuscles: ['Chest', 'Cardio', 'Quads'],
    animationType: 'squat'
  },
  {
    id: 'fu4',
    name: 'Thrusters',
    germanName: 'Thrusters',
    muscleGroup: 'fullbody',
    difficulty: 'advanced',
    equipment: 'barbell',
    caloriesBurned: 125,
    description: 'Devastating squat and overhead press hybrid.',
    germanDescription: 'Kombinationsübung aus tiefer Kniebeuge und Schulterdrücken.',
    steps: [
      'Clean barbell to front rack, feet shoulder-width.',
      'Perform a full deep front squat.',
      'Stand up explosively, driving bar overhead in one fluid motion.'
    ],
    germanSteps: [
      'Hantelstange auf Schultern ablegen, Füße schulterbreit.',
      'Eine tiefe Frontkniebeuge ausführen.',
      'Explosiv aufstehen und die Stange in einer Bewegung über den Kopf drücken.'
    ],
    tips: ['Transfer leg energy into the overhead press.', 'Excellent full-body conditioning.'],
    germanTips: ['Die Beinkraft fließend in das Drücken überführen.', 'Exzellente Ganzkörper-Konditionierung.'],
    secondaryMuscles: ['Shoulders', 'Quads', 'Core'],
    animationType: 'squat'
  },
  {
    id: 'fu5',
    name: 'Clean and Press',
    germanName: 'Umsetzen und Drücken',
    muscleGroup: 'fullbody',
    difficulty: 'advanced',
    equipment: 'barbell',
    caloriesBurned: 130,
    description: 'Olympic lifting compound moving barbell from floor to overhead.',
    germanDescription: 'Olympische Grundübung: Hantel vom Boden auf die Schultern und über Kopf befördern.',
    steps: [
      'Deadlift bar up explosively, pull bar high, drop under bar to clean it to shoulders.',
      'Squeeze core and glutes, press barbell overhead.',
      'Lower barbell to floor under control.'
    ],
    germanSteps: [
      'Die Hantel explosiv vom Boden heben, hochziehen und auf den Schultern fangen.',
      'Rumpf und Gesäß anspannen, Stange über den Kopf drücke.',
      'Stange kontrolliert wieder zum Boden absenken.'
    ],
    tips: ['Highly technical; learn clean phase first.', 'Use whole body coordination.'],
    germanTips: ['Sehr technische Übung; Umsetzen zuerst üben.', 'Koordiniertes Ganzkörperzusammenspiel erforderlich.'],
    secondaryMuscles: ['Traps', 'Shoulders', 'Legs'],
    animationType: 'hinge'
  },
  {
    id: 'fu6',
    name: 'Snatch',
    germanName: 'Reißen',
    muscleGroup: 'fullbody',
    difficulty: 'advanced',
    equipment: 'barbell',
    caloriesBurned: 140,
    description: 'High-level Olympic lift pulling barbell from floor overhead in one movement.',
    germanDescription: 'Die Königsklasse des Gewichthebens: LH in einer Bewegung über Kopf reißen.',
    steps: [
      'Take wide grip on bar, crouch with flat back.',
      'Pull bar up explosively, shrug and pull yourself under the bar.',
      'Catch bar overhead with fully extended arms in overhead squat.',
      'Stand up.'
    ],
    germanSteps: [
      'Die Stange sehr breit greifen, Rücken gerade halten.',
      'Stange explosiv nach oben beschleunigen, unter die Stange abtauchen.',
      'Die Stange mit gestreckten Armen in der Kniebeuge über Kopf fangen.',
      'Aufstehen.'
    ],
    tips: ['Requires maximum power and coordination.', 'Safety first: start with empty bar.'],
    germanTips: ['Erfordert maximale Explosivkraft.', 'Sicherheit zuerst: Mit leerer Stange beginnen.'],
    secondaryMuscles: ['Shoulders', 'Legs', 'Back'],
    animationType: 'hinge'
  },
  {
    id: 'fu7',
    name: 'Sumo Deadlift',
    germanName: 'Sumo-Kreuzheben',
    muscleGroup: 'legs', // can be fullbody
    difficulty: 'advanced',
    equipment: 'barbell',
    caloriesBurned: 110,
    description: 'Deadlift variation with ultra-wide stance shifting focus to quads and adductors.',
    germanDescription: 'Kreuzheben mit sehr breitem Stand zur Entlastung des unteren Rückens.',
    steps: [
      'Stand with feet ultra-wide, toes pointing outward.',
      'Grip barbell inside knees.',
      'Maintain upright torso, drive legs into floor to stand up.'
    ],
    germanSteps: [
      'Füße sehr breit aufstellen, Fußspitzen zeigen nach außen.',
      'Die Hantelstange zwischen den Beinen greifen.',
      'Oberkörper aufrechter halten, durch die Beinkraft aufstehen.'
    ],
    tips: ['Keep knees in line with toes.', 'Squeeze glutes at peak.'],
    germanTips: ['Knie in Richtung der Zehenspitzen drücken.', 'Gesäß am Endpunkt fest anspannen.'],
    secondaryMuscles: ['Glutes', 'Adductors', 'Back'],
    animationType: 'hinge'
  },
  {
    id: 'fu8',
    name: 'Zercher Squats',
    germanName: 'Zercher Kniebeugen',
    muscleGroup: 'legs',
    difficulty: 'advanced',
    equipment: 'barbell',
    caloriesBurned: 115,
    description: 'Barbell is held in crooks of elbows, challenging upper back and core bracing.',
    germanDescription: 'Hantel liegt in den Ellbogenkehlen, fordert extrem Rumpf und Nacken.',
    steps: [
      'Hook barbell in crooks of elbows, clasp hands together.',
      'Position feet shoulder-width.',
      'Squat down deep keeping elbows high and core braced.'
    ],
    germanSteps: [
      'Die Hantelstange in den Ellbogenbeugen platzieren, Hände falten.',
      'Füße schulterbreit aufstellen.',
      'Tief in die Kniebeuge gehen, Ellbogen oben und Rumpf fest halten.'
    ],
    tips: ['Requires high tolerance and core stability.', 'Squeeze upper back.'],
    germanTips: ['Erfordert hohe Schmerztoleranz und Rumpfstabilität.', 'Oberen Rücken stark anspannen.'],
    secondaryMuscles: ['Core', 'Upper Back'],
    animationType: 'squat'
  },
  {
    id: 'fu9',
    name: 'Pistol Squats',
    germanName: 'Einbeinige Kniebeugen / Pistol Squats',
    muscleGroup: 'legs',
    difficulty: 'advanced',
    equipment: 'bodyweight',
    caloriesBurned: 100,
    description: 'Exceptional test of unilateral leg strength, flexibility, and balance.',
    germanDescription: 'Extremer Härtetest für einbeinige Kraft, Balance und Beweglichkeit.',
    steps: [
      'Stand on one leg, extend other leg straight forward.',
      'Lower hips slowly into deep squat while keeping other leg elevated.',
      'Drive back up to starting.'
    ],
    germanSteps: [
      'Auf einem Bein stehen, das andere gerade nach vorne ausstrecken.',
      'Die Hüfte langsam absenken in die tiefe Hocke, Bein bleibt gestreckt.',
      'Über das Standbein kraftvoll wieder aufstehen.'
    ],
    tips: ['Ankle mobility is critical.', 'Use a pole/ TRX band for assist initially.'],
    germanTips: ['Fußgelenksbeweglichkeit ist extrem wichtig.', 'Anfangs an einer Stange festhalten.'],
    secondaryMuscles: ['Core', 'Glutes'],
    animationType: 'squat'
  },
  {
    id: 'fu10',
    name: 'Landmine Press',
    germanName: 'Landmine-Presse einarmig',
    muscleGroup: 'shoulders',
    difficulty: 'beginner',
    equipment: 'barbell',
    caloriesBurned: 75,
    description: 'Safe, diagonal shoulder pressing utilizing landmine setup.',
    germanDescription: 'Schulterfreundliches, diagonales Drücken an der Landmine.',
    steps: [
      'Stand in split stance holding end of barbell at shoulder.',
      'Press barbell diagonally up and forward.',
      'Lower under control.'
    ],
    germanSteps: [
      'Im Ausfallschritt stehen, das Ende der Stange an der Schulter halten.',
      'Die Stange diagonal nach vorne/oben drücken.',
      'Kontrolliert absenken.'
    ],
    tips: ['Brace core to avoid rotation.', 'Excellent option for shoulder rehab.'],
    germanTips: ['Rumpf stabilisieren gegen Rotation.', 'Schonende Alternative bei Schulterproblemen.'],
    secondaryMuscles: ['Chest', 'Triceps'],
    animationType: 'press'
  },
  {
    id: 'fu11',
    name: 'Sled Push',
    germanName: 'Schlitten-Schieben / Prowler',
    muscleGroup: 'fullbody',
    difficulty: 'intermediate',
    equipment: 'machine', // sled acts like machine/heavy resistance
    caloriesBurned: 135,
    description: 'Highly taxing dynamic full-body push conditioning.',
    germanDescription: 'Extrem forderndes Konditionstraining durch Schieben eines Gewichtsschlittens.',
    steps: [
      'Grip sled handles low or high, lean forward.',
      'Drive legs aggressively to push sled forward.',
      'Maintain strong spine throughout.'
    ],
    germanSteps: [
      'Die Griffe des Schlittens greifen, weit nach vorne lehnen.',
      'Die Beine aggressiv in den Boden rammen, um Schlitten zu schieben.',
      'Wirbelsäule permanent gestreckt und stabil halten.'
    ],
    tips: ['Keep arms extended or tucked based on comfort.', 'Incredible leg burn.'],
    germanTips: ['Arme gestreckt lassen oder anwinkeln.', 'Extremer Reiz für die Oberschenkel.'],
    secondaryMuscles: ['Quads', 'Glutes', 'Cardio'],
    animationType: 'lunges'
  },
  {
    id: 'fu12',
    name: 'Battle Ropes',
    germanName: 'Battle Ropes / Kampfseile',
    muscleGroup: 'fullbody',
    difficulty: 'beginner',
    equipment: 'bands', // ropes act like band/elastic/rope
    caloriesBurned: 105,
    description: 'High-intensity dynamic conditioning utilizing rope slamming.',
    germanDescription: 'Hochintensives Seiltraining zur Fettverbrennung und Armkraft.',
    steps: [
      'Hold rope ends, stand in half squat.',
      'Slam ropes up and down alternately to create waves.',
      'Engage core and move fast.'
    ],
    germanSteps: [
      'Seilenden fassen, in die Halbhocke gehen.',
      'Die Seile abwechselnd auf und ab peitschen, um Wellen zu erzeugen.',
      'Rumpf anspannen und so schnell wie möglich arbeiten.'
    ],
    tips: ['Keep movement fast.', 'Do not lock out knees.'],
    germanTips: ['Die Frequenz sehr hoch halten.', 'Knie nicht ganz durchstrecken.'],
    secondaryMuscles: ['Arms', 'Shoulders', 'Cardio'],
    animationType: 'raise'
  },
  {
    id: 'fu13',
    name: 'Wall Balls',
    germanName: 'Wall Balls',
    muscleGroup: 'fullbody',
    difficulty: 'intermediate',
    equipment: 'dumbbell', // medicine ball
    caloriesBurned: 110,
    description: 'Slam ball squat and throw to target target on wall.',
    germanDescription: 'Kniebeuge mit Medizinball-Wurf an ein Wandziel.',
    steps: [
      'Hold medicine ball at chest, stand facing wall.',
      'Perform deep squat.',
      'Stand up explosively, throwing ball to target on wall.',
      'Catch ball and sink immediately into squat.'
    ],
    germanSteps: [
      'Medizinball vor der Brust halten, Blick zur Wand.',
      'Eine tiefe Kniebeuge ausführen.',
      'Explosiv aufstehen und den Ball hoch an das Wandziel werfen.',
      'Den Ball fangen und direkt in die nächste Kniebeuge sinken.'
    ],
    tips: ['Keep weight in heels during squat.', 'Catch the ball smoothly.'],
    germanTips: ['Gewicht beim Hocken in den Fersen halten.', 'Den Ball weich abfedern beim Fangen.'],
    secondaryMuscles: ['Shoulders', 'Quads', 'Core'],
    animationType: 'squat'
  },
  {
    id: 'fu14',
    name: 'Box Jumps',
    germanName: 'Box Jumps / Sprungbox',
    muscleGroup: 'legs',
    difficulty: 'intermediate',
    equipment: 'bodyweight',
    caloriesBurned: 95,
    description: 'Plyometric explosive jump onto elevated platform.',
    germanDescription: 'Plyometrisches Sprungtraining für Explosivkraft der Beine.',
    steps: [
      'Stand facing box.',
      'Swing arms back, dip hips, jump explosively up.',
      'Land softly on box with knees bent.'
    ],
    germanSteps: [
      'Vor der Box aufstellen.',
      'Arme nach hinten schwingen, in die Halbhocke gehen, abspringen.',
      'Weich in der Hocke auf der Box landen.'
    ],
    tips: ['Stand tall on box to finish rep.', 'Step down; do not jump backwards down.'],
    germanTips: ['Auf der Box komplett aufrichten.', 'Rückwärts vorsichtig absteigen, nicht springen.'],
    secondaryMuscles: ['Calves', 'Glutes', 'Cardio'],
    animationType: 'squat'
  },
  {
    id: 'fu15',
    name: 'Turkish Get-Ups',
    germanName: 'Turkish Get-Up',
    muscleGroup: 'fullbody',
    difficulty: 'advanced',
    equipment: 'kettlebell',
    caloriesBurned: 100,
    description: 'Complex developmental movement rolling from floor to standing holding weight overhead.',
    germanDescription: 'Komplexe, hocheffektive Aufstehbewegung mit über Kopf gehaltener Kugel.',
    steps: [
      'Lie on floor holding kettlebell straight up in one arm.',
      'Roll to elbow, then hand of free side.',
      'Sweep leg back to half-kneeling, stand straight up.',
      'Reverse steps carefully back to floor.'
    ],
    germanSteps: [
      'Flach auf den Boden legen, KB mit gestrecktem Arm über Kopf halten.',
      'Auf den Ellbogen, dann die Hand der freien Seite aufrichten.',
      'Hüfte heben, das freie Bein nach hinten durchziehen zum Knien.',
      'Aufstehen, danach alle Schritte in umgekehrter Reihenfolge abarbeiten.'
    ],
    tips: ['Keep eye on the kettlebell throughout movement.', 'Move slowly; take your time.'],
    germanTips: ['Den Blick permanent auf die Kettlebell gerichtet lassen.', 'Extrem langsam bewegen; Schritt für Schritt.'],
    secondaryMuscles: ['Shoulders', 'Core', 'Hamstrings'],
    animationType: 'hinge'
  },
  {
    id: 'fu16',
    name: 'Renegade Rows',
    germanName: 'Renegade Rows',
    muscleGroup: 'core', // fullbody
    difficulty: 'intermediate',
    equipment: 'dumbbell',
    caloriesBurned: 90,
    description: 'Plank row holding dumbbells, challenging anti-rotation and upper back.',
    germanDescription: 'Liegestützposition auf Kurzhanteln mit abwechselndem Rudern.',
    steps: [
      'Assume push-up position holding dumbbells on floor.',
      'Hold rigid plank, pull one dumbbell up to hip.',
      'Lower, repeat on other side.'
    ],
    germanSteps: [
      'Liegestützposition einnehmen, Hände greifen KH am Boden.',
      'In perfekter Brett-Haltung eine Hantel zur Hüfte hochrudern.',
      'Absenken, danach die andere Seite rudern.'
    ],
    tips: ['Do not let hips rotate.', 'Set feet wider for better stability.'],
    germanTips: ['Hüftrotation um jeden Preis verhindern.', 'Füße für besseren Stand breiter aufstellen.'],
    secondaryMuscles: ['Back', 'Shoulders'],
    animationType: 'plank'
  },
  {
    id: 'fu17',
    name: 'L-Sit',
    germanName: 'L-Sitz',
    muscleGroup: 'core',
    difficulty: 'advanced',
    equipment: 'bodyweight',
    caloriesBurned: 80,
    description: 'Static hold lifting full bodyweight on parallel bars with straight legs forward.',
    germanDescription: 'Isometrischer Halteklimmzug/Stütz am Barren mit nach vorne gestreckten Beinen.',
    steps: [
      'Support weight on parallettes/bars with straight arms.',
      'Lift straight legs forward parallel to ground, forming an L-shape.',
      'Hold position statically.'
    ],
    germanSteps: [
      'Gewicht auf Barrengriffen mit vollgestreckten Armen stützen.',
      'Die Beine gerade nach vorne anheben (parallel zum Boden), ein L bilden.',
      'Die Position starr halten.'
    ],
    tips: ['Depress shoulders down strongly.', 'Incredibly hard core and hip flexor test.'],
    germanTips: ['Schultern aktiv nach unten pressen.', 'Extrem anspruchsvoll für Bauch und Hüftbeuger.'],
    secondaryMuscles: ['Shoulders', 'Arms'],
    animationType: 'plank'
  },
  {
    id: 'fu18',
    name: 'Bear Crawl',
    germanName: 'Bärenkrabbeln',
    muscleGroup: 'fullbody',
    difficulty: 'beginner',
    equipment: 'bodyweight',
    caloriesBurned: 85,
    description: 'Crawling movement staying extremely low, building dynamic core endurance.',
    germanDescription: 'Krabbelübung nah am Boden zur Förderung dynamischer Rumpfstabilität.',
    steps: [
      'Get on all fours, lift knees 5cm off floor.',
      'Move forward by taking alternating steps with hand and opposite foot.',
      'Keep back completely flat like a table.'
    ],
    germanSteps: [
      'Auf alle Viere gehen, Knie ca. 5cm vom Boden anheben.',
      'Vorwärts krabbeln: linke Hand/rechter Fuß, danach rechte Hand/linker Fuß.',
      'Rücken absolut flach halten, wie eine Tischplatte.'
    ],
    tips: ['Do not lift hips high.', 'Great full-body burn.'],
    germanTips: ['Die Hüfte nicht hochschieben.', 'Hervorragende Ganzkörper-Aktivierung.'],
    secondaryMuscles: ['Core', 'Shoulders', 'Quads'],
    animationType: 'plank'
  }
];
