import type {
  BibleStory,
  CameraShot,
  CharacterAction,
  KenBurnsEffect,
  LanguageCode,
  ParticleEffect,
  PropType,
  SceneEnvironment,
  StoryCategory,
  StoryScene,
  VideoFormat,
  VoicePreset,
} from '@/types/story';

export const STORY_CATEGORIES: StoryCategory[] = [
  'Old Testament',
  'New Testament',
  'Miracles',
  'Parables',
  'Friendship',
  'Faith',
  'Courage',
  'Kindness',
  'Forgiveness',
  'Prayer',
  'Family',
  'Animals',
];

interface HeroSeed {
  id: string;
  nameEn: string;
  nameTa: string;
  tunicColor: string;
  sashColor: string;
  prop: PropType;
  categories: StoryCategory[];
  reference: string;
  hookEn: string;
  hookTa: string;
}

interface SettingSeed {
  id: string;
  nameEn: string;
  nameTa: string;
  env: SceneEnvironment;
  particles: ParticleEffect;
  visualPrompt: string;
}

interface ConflictSeed {
  id: string;
  setupEn: string;
  setupTa: string;
  risingEn: string;
  risingTa: string;
  prayerEn: string;
  prayerTa: string;
  action: CharacterAction;
  emotion: 'curious' | 'brave' | 'peaceful' | 'joyful' | 'amazed';
}

interface TurningPointSeed {
  id: string;
  climaxEn: string;
  climaxTa: string;
  solutionEn: string;
  solutionTa: string;
  action: CharacterAction;
  particles: ParticleEffect;
}

interface LessonSeed {
  id: string;
  en: string;
  ta: string;
  verse: string;
  endingEn: string;
  endingTa: string;
}

const HEROES: HeroSeed[] = [
  {
    id: 'david',
    nameEn: 'Young Shepherd David',
    nameTa: 'இளைய மேய்ப்பன் தாவீது',
    tunicColor: '#6D28D9',
    sashColor: '#F59E0B',
    prop: 'harp',
    categories: ['Old Testament', 'Courage', 'Faith', 'Prayer', 'Animals'],
    reference: '1 Samuel 17 & Psalm 23',
    hookEn: 'What can a tiny shepherd boy do when everyone else feels too scared to move?',
    hookTa: 'எல்லோரும் பயந்து நின்றபோது, சின்ன மேய்ப்பன் தாவீது என்ன செய்தான் தெரியுமா?',
  },
  {
    id: 'noah',
    nameEn: 'Builder Noah',
    nameTa: 'நோவா தாத்தா',
    tunicColor: '#B45309',
    sashColor: '#38BDF8',
    prop: 'rainbow',
    categories: ['Old Testament', 'Animals', 'Faith', 'Family'],
    reference: 'Genesis 6–9',
    hookEn: 'Imagine building a giant wooden boat under sunny skies because you trust God!',
    hookTa: 'மழையே இல்லாத வெயில் நாளில், கடவுளை நம்பி பெரிய கப்பல் கட்டினால் எப்படி இருக்கும்?',
  },
  {
    id: 'daniel',
    nameEn: 'Brave Daniel',
    nameTa: 'தைரியமான தானியேல்',
    tunicColor: '#4338CA',
    sashColor: '#FBBF24',
    prop: 'lion',
    categories: ['Old Testament', 'Prayer', 'Courage', 'Animals'],
    reference: 'Daniel 6',
    hookEn: 'Would you keep praying to God even when roaring lions waited right nearby?',
    hookTa: 'சிங்கங்கள் அருகில் இருந்தாலும், நீங்கள் கடவுளிடம் ஜெபம் செய்வீர்களா?',
  },
  {
    id: 'esther',
    nameEn: 'Queen Esther',
    nameTa: 'ராணி எஸ்தர்',
    tunicColor: '#7C3AED',
    sashColor: '#FDE047',
    prop: 'lantern',
    categories: ['Old Testament', 'Courage', 'Family', 'Kindness'],
    reference: 'Esther 4–5',
    hookEn: 'Can one brave, kind voice inside a royal palace save an entire family?',
    hookTa: 'அரண்மனையில் ஒரு தைரியமான அன்பான குரல் ஒரு முழு குடும்பத்தையும் காப்பாற்ற முடியுமா?',
  },
  {
    id: 'ruth',
    nameEn: 'Kind Ruth',
    nameTa: 'அன்பான ரூத்',
    tunicColor: '#0D9488',
    sashColor: '#F59E0B',
    prop: 'basket',
    categories: ['Old Testament', 'Kindness', 'Family', 'Friendship'],
    reference: 'Ruth 1–2',
    hookEn: 'Look how a loving friend never leaves family behind when times get hard!',
    hookTa: 'கஷ்டமான நேரத்திலும் குடும்பத்தை விட்டுப் பிரியாத அன்பான தோழியின் கதை இது!',
  },
  {
    id: 'miriam',
    nameEn: 'Little Sister Miriam',
    nameTa: 'சகோதரி மிரியாம்',
    tunicColor: '#0284C7',
    sashColor: '#FCD34D',
    prop: 'basket',
    categories: ['Old Testament', 'Family', 'Courage', 'Miracles'],
    reference: 'Exodus 2 & 15',
    hookEn: 'Watch how a quick-thinking big sister protected her baby brother by the river!',
    hookTa: 'நதிக்கரையில் தன் தம்பியை ஒரு புத்திசாலி அக்கா எப்படிப் பாதுகாத்தாள் பாருங்கள்!',
  },
  {
    id: 'samuel',
    nameEn: 'Listening Samuel',
    nameTa: 'சிறுவன் சாமுவேல்',
    tunicColor: '#4F46E5',
    sashColor: '#A78BFA',
    prop: 'lantern',
    categories: ['Old Testament', 'Prayer', 'Faith'],
    reference: '1 Samuel 3',
    hookEn: 'Who was calling young Samuel’s name softly in the quiet night?',
    hookTa: 'அமைதியான இரவில் சிறுவன் சாமுவேலின் பெயரை மெதுவாக அழைத்தது யார்?',
  },
  {
    id: 'joseph',
    nameEn: 'Forgiving Joseph',
    nameTa: 'மன்னித்த யோசேப்பு',
    tunicColor: '#EC4899',
    sashColor: '#38BDF8',
    prop: 'scroll',
    categories: ['Old Testament', 'Forgiveness', 'Family', 'Faith'],
    reference: 'Genesis 37 & 45',
    hookEn: 'Could you forgive someone with a huge hug after they broke your heart?',
    hookTa: 'உங்களை வருத்தியவர்களைப் பெரிய அன்போடு மன்னிக்க உங்களால் முடியுமா?',
  },
  {
    id: 'moses',
    nameEn: 'Leader Moses',
    nameTa: 'தலைவர் மோசே',
    tunicColor: '#9333EA',
    sashColor: '#FBBF24',
    prop: 'staff',
    categories: ['Old Testament', 'Miracles', 'Courage', 'Faith'],
    reference: 'Exodus 14',
    hookEn: 'What happens when a wide blue sea blocks the road and God tells you to step forward?',
    hookTa: 'பெரிய கடல் வழியை மறிக்கும்போது, கடவுள் முன்னே செல்லச் சொன்னால் என்ன நடக்கும்?',
  },
  {
    id: 'jonah',
    nameEn: 'Jonah at Sea',
    nameTa: 'யோனா',
    tunicColor: '#0EA5E9',
    sashColor: '#F97316',
    prop: 'boat',
    categories: ['Old Testament', 'Forgiveness', 'Animals', 'Prayer'],
    reference: 'Jonah 1–3',
    hookEn: 'Wait—did God really send a gentle giant fish to rescue Jonah and give him a second chance?',
    hookTa: 'யோனாவைக் காப்பாற்றி இரண்டாவது வாய்ப்பு தர கடவுள் பெரிய மீனை அனுப்பினாரா?',
  },
  {
    id: 'boy_loaves',
    nameEn: 'The Boy with Five Loaves',
    nameTa: 'ஐந்து அப்பம் தந்த சிறுவன்',
    tunicColor: '#16A34A',
    sashColor: '#FBBF24',
    prop: 'basket',
    categories: ['New Testament', 'Miracles', 'Kindness', 'Friendship'],
    reference: 'John 6:1–13',
    hookEn: 'Can one kid’s tiny lunchbox feed thousands of hungry people on a sunny hill?',
    hookTa: 'ஒரு சின்னப் பையனின் மதிய உணவு ஆயிரக்கணக்கான மக்களின் பசியைத் தீர்க்குமா?',
  },
  {
    id: 'peter',
    nameEn: 'Fisherman Peter',
    nameTa: 'மீனவர் பேதுரு',
    tunicColor: '#2563EB',
    sashColor: '#F59E0B',
    prop: 'boat',
    categories: ['New Testament', 'Miracles', 'Faith', 'Friendship'],
    reference: 'Matthew 14:22–33',
    hookEn: 'Look what happens when Peter keeps his eyes on Jesus during a wavy storm!',
    hookTa: 'புயல் அலையிலும் இயேசுவை மட்டும் பார்த்து நடந்த பேதுருவுக்கு என்ன நடந்தது பாருங்கள்!',
  },
  {
    id: 'zacchaeus',
    nameEn: 'Cheerful Zacchaeus',
    nameTa: 'சிறிய சகேயு',
    tunicColor: '#D97706',
    sashColor: '#7C3AED',
    prop: 'lantern',
    categories: ['New Testament', 'Forgiveness', 'Kindness'],
    reference: 'Luke 19:1–10',
    hookEn: 'Why did a grown man climb high up a sycamore tree just to see Jesus smile?',
    hookTa: 'இயேசுவின் புன்னகையைப் பார்க்க சகேயு ஏன் உயரமான மரத்தில் ஏறினான் தெரியுமா?',
  },
  {
    id: 'good_samaritan',
    nameEn: 'The Helpful Traveler',
    nameTa: 'நல்ல சமாரியன்',
    tunicColor: '#7C3AED',
    sashColor: '#10B981',
    prop: 'staff',
    categories: ['New Testament', 'Parables', 'Kindness', 'Friendship'],
    reference: 'Luke 10:25–37',
    hookEn: 'Who stopped to become a real friend when everyone else walked right past?',
    hookTa: 'எல்லோரும் கடந்து போனபோது, உண்மையான நண்பனாக நின்று உதவியது யார்?',
  },
  {
    id: 'good_shepherd',
    nameEn: 'The Gentle Shepherd',
    nameTa: 'நல்ல மேய்ப்பன்',
    tunicColor: '#5B21B6',
    sashColor: '#FDE047',
    prop: 'sheep',
    categories: ['New Testament', 'Parables', 'Animals', 'Kindness'],
    reference: 'Luke 15:1–7',
    hookEn: 'Ninety-nine sheep are cozy and safe—so why is the shepherd searching for just one tiny lamb?',
    hookTa: 'தொண்ணூற்றொன்பது ஆடுகள் பாதுகாப்பாக இருந்தாலும், மேய்ப்பன் ஏன் அந்த ஒரு குட்டியைத் தேடுகிறார்?',
  },
  {
    id: 'timothy',
    nameEn: 'Young Timothy',
    nameTa: 'இளைய திமோத்தேயு',
    tunicColor: '#059669',
    sashColor: '#F59E0B',
    prop: 'scroll',
    categories: ['New Testament', 'Family', 'Faith', 'Prayer'],
    reference: '2 Timothy 1:5 & 3:15',
    hookEn: 'How did young Timothy learn that even kids can lead others with love and prayer?',
    hookTa: 'சிறுவயதிலேயே அன்பாலும் ஜெபத்தாலும் மற்றவர்களுக்கு வழிகாட்ட திமோத்தேயு எப்படி கற்றான்?',
  },
];

const SETTINGS: SettingSeed[] = [
  {
    id: 'bethlehem_hills',
    nameEn: 'Bethlehem Green Hillside',
    nameTa: 'பெத்லகேம் பசுமை மலை',
    env: 'meadow',
    particles: 'sunbeams',
    visualPrompt: 'sunlit rolling green hills of Bethlehem, fluffy sheep grazing, wildflowers, golden hour glow',
  },
  {
    id: 'galilee_shore',
    nameEn: 'Sparkling Sea of Galilee',
    nameTa: 'கலிலேயா கடற்கரை',
    env: 'sea',
    particles: 'water_spray',
    visualPrompt: 'crystal blue Sea of Galilee, wooden fishing boat, sunlit ripples, vibrant Pixar style',
  },
  {
    id: 'olive_garden',
    nameEn: 'Peaceful Olive Grove',
    nameTa: 'ஒலிவத் தோட்டம்',
    env: 'garden',
    particles: 'fireflies',
    visualPrompt: 'ancient olive trees, stone garden path, glowing golden fireflies, warm lantern light',
  },
  {
    id: 'jerusalem_courtyard',
    nameEn: 'Sunny Jerusalem Courtyard',
    nameTa: 'எருசலேம் முற்றம்',
    env: 'village',
    particles: 'sparkles',
    visualPrompt: 'warm limestone arches of ancient Jerusalem courtyard, potted palms, bright morning sunlight',
  },
  {
    id: 'desert_oasis',
    nameEn: 'Golden Desert Oasis',
    nameTa: 'பாலைவன சோலை',
    env: 'desert',
    particles: 'manna_glow',
    visualPrompt: 'soft golden desert sand dunes beside a clear blue oasis pool with date palms',
  },
  {
    id: 'starry_camp',
    nameEn: 'Starry Shepherd Meadow',
    nameTa: 'நட்சத்திரப் புல்வெளி',
    env: 'starry_night',
    particles: 'fireflies',
    visualPrompt: 'deep violet twilight sky filled with twinkling stars, gentle lambs resting nearby',
  },
  {
    id: 'palace_garden',
    nameEn: 'Royal Courtyard Garden',
    nameTa: 'அரச தோட்டம்',
    env: 'palace',
    particles: 'sparkles',
    visualPrompt: 'majestic stone colonnade, blooming jasmine and pomegranate trees, warm purple and gold sky',
  },
  {
    id: 'jordan_bank',
    nameEn: 'Gentle Jordan Riverbank',
    nameTa: 'யோர்தான் நதிக்கரை',
    env: 'sea',
    particles: 'rainbow_mist',
    visualPrompt: 'shimmering Jordan River flowing between lush reeds under a bright rainbow sky',
  },
  {
    id: 'jericho_path',
    nameEn: 'Sycamore Lane in Jericho',
    nameTa: 'எரிகோ மரப் பாதை',
    env: 'village',
    particles: 'sunbeams',
    visualPrompt: 'wide sycamore tree shading a cheerful cobblestone path in Jericho',
  },
  {
    id: 'mountain_meadow',
    nameEn: 'High Morning Mountain',
    nameTa: 'காலை மலைச்சிகரம்',
    env: 'meadow',
    particles: 'manna_glow',
    visualPrompt: 'peaceful mountain overlook with soft white clouds below and golden sunrise rays',
  },
  {
    id: 'carpenter_yard',
    nameEn: 'Warm Village Workshop',
    nameTa: 'அன்பான கிராமப் பட்டறை',
    env: 'village',
    particles: 'sparkles',
    visualPrompt: 'cozy sunlit stone and cedar courtyard workshop with olive oil lamps and gentle doves',
  },
  {
    id: 'rainbow_valley',
    nameEn: 'Promise Rainbow Valley',
    nameTa: 'வானவில் பள்ளத்தாக்கு',
    env: 'garden',
    particles: 'rainbow_mist',
    visualPrompt: 'vivid seven-color rainbow arching over a refreshed green valley with playful lambs',
  },
];

const CONFLICTS: ConflictSeed[] = [
  {
    id: 'storm_fear',
    setupEn: 'Dark clouds suddenly rolled across the sky, and strong winds began to shake the trees.',
    setupTa: 'திடீரென்று கருமேகங்கள் சூழ்ந்து, பலத்த காற்று மரங்களை அசைக்கத் தொடங்கியது.',
    risingEn: 'Friends looked around nervously, wondering how they would ever stay safe through the storm.',
    risingTa: 'இந்தப் புயலில் நாம் எப்படிப் பாதுகாப்பாக இருப்போம் என்று நண்பர்கள் பயந்தார்கள்.',
    prayerEn: 'Taking a deep breath, they folded their hands and prayed for God’s peace right away.',
    prayerTa: 'ஆழ்ந்த மூச்சு எடுத்து, கைகளைக் கூப்பி உடனே கடவுளின் அமைதிக்காக ஜெபித்தார்கள்.',
    action: 'pray',
    emotion: 'brave',
  },
  {
    id: 'lost_lamb',
    setupEn: 'Suddenly, one tiny fluffy lamb chased a butterfly and wandered far past the rocky hill.',
    setupTa: 'திடீரென்று ஒரு சின்ன ஆட்டுக்குட்டி வண்ணத்துப்பூச்சியைத் துரத்தி வழி தவறிப் போனது.',
    risingEn: 'Shadows grew longer across the valley, and the little lamb bleated softly for help.',
    risingTa: 'பள்ளத்தாக்கில் நிழல் நீண்டபோது, அந்த ஆட்டுக்குட்டி உதவிக்காக மெதுவாகக் கத்தியது.',
    prayerEn: 'Asking God for sharp eyes and brave feet, the search began down the winding trail.',
    prayerTa: 'கடவுளிடம் ஞானமும் தைரியமும் கேட்டு, அந்தக் குட்டியைத் தேடிப் புறப்பட்டார்கள்.',
    action: 'run',
    emotion: 'curious',
  },
  {
    id: 'shared_lunch',
    setupEn: 'Hundreds of travelers grew tired and hungry far from home, with no food stalls nearby.',
    setupTa: 'ஊரிலிருந்து தூரத்தில் இருந்த பலருக்குப் பசி எடுத்தது; அருகில் உணவும் இல்லை.',
    risingEn: 'Everyone checked their bags, but only one small basket of bread and fruit was left.',
    risingTa: 'எல்லோரும் பைகளைப் பார்த்தார்கள்; ஆனால் ஒரு சின்னக் கூடை உணவு மட்டுமே இருந்தது.',
    prayerEn: 'With a cheerful smile, that little meal was lifted up to God in thankful prayer.',
    prayerTa: 'மகிழ்ச்சியான புன்னகையுடன் அந்தச் சிறிய உணவைக் கடவுளுக்கு நன்றியோடு கொடுத்தார்கள்.',
    action: 'wave',
    emotion: 'curious',
  },
  {
    id: 'broken_promise',
    setupEn: 'A close friend spoke harsh words and broke a promise, leaving hurt feelings in the group.',
    setupTa: 'ஒரு நெருங்கிய நண்பர் கடுமையாகப் பேசியதால், எல்லோருடைய மனதிலும் வருத்தம் ஏற்பட்டது.',
    risingEn: 'Arms crossed and faces frowned—nobody wanted to talk or play together anymore.',
    risingTa: 'எல்லோரும் கோபத்தோடு முகம் திருப்பிக் கொண்டார்கள்; யாரும் பேச விரும்பவில்லை.',
    prayerEn: 'Whispering a prayer for a gentle heart, kindness chose forgiveness over anger.',
    prayerTa: 'அன்பான இதயம் வேண்டி ஜெபித்து, கோபத்தை விட்டு மன்னிக்கத் தீர்மானித்தார்கள்.',
    action: 'speak',
    emotion: 'peaceful',
  },
  {
    id: 'heavy_task',
    setupEn: 'A giant task stood ahead before sunset, and neighbors whispered that kids were too small.',
    setupTa: 'மாலைக்குள் முடிக்க வேண்டிய பெரிய வேலை முன் நின்றது; சிறியவர்களால் முடியாது என்றார்கள்.',
    risingEn: 'Heavy stones and long trails made tired knees wobble at the very first step.',
    risingTa: 'பெரிய கற்களும் நீண்ட பாதையும் முதலில் கொஞ்சம் கஷ்டமாகத் தெரிந்தன.',
    prayerEn: 'Trusting God’s strength instead of fear, small hands got ready to work with joy!',
    prayerTa: 'பயத்தை விட்டு கடவுளின் பலத்தை நம்பி, சிறிய கைகள் உற்சாகமாக வேலையைத் தொடங்கின!',
    action: 'walk',
    emotion: 'brave',
  },
  {
    id: 'left_out',
    setupEn: 'At the edge of the courtyard, a shy newcomer stood alone watching everyone else laugh.',
    setupTa: 'முற்றத்தின் ஓரத்தில் ஒரு புதிய நண்பர் கூச்சத்தோடு தனியாக நின்று கொண்டிருந்தார்.',
    risingEn: 'Nobody had noticed their lonely face, and tears nearly started to fall.',
    risingTa: 'அவரின் தனிமையை யாரும் கவனிக்காததால், கண்கள் கலங்கத் தொடங்கின.',
    prayerEn: 'Remembering how Jesus loves everyone, a brave step of friendship reached right out!',
    prayerTa: 'இயேசு எல்லோரையும் நேசிக்கிறார் என்பதை நினைத்து, அன்போடு கை நீட்டி அழைத்தார்கள்!',
    action: 'wave',
    emotion: 'joyful',
  },
  {
    id: 'standing_truth',
    setupEn: 'Older kids tried taking an unfair shortcut and urged everyone to hide the truth.',
    setupTa: 'சிலர் தவறான குறுக்குவழியைத் தேர்ந்தெடுத்து, உண்மையை மறைக்கச் சொன்னார்கள்.',
    risingEn: 'Saying no felt scary when the whole crowd stared back waiting for an answer.',
    risingTa: 'எல்லோரும் பார்க்கும்போது தவறுக்கு "வேண்டாம்" என்று சொல்வது கொஞ்சம் பயமாக இருந்தது.',
    prayerEn: 'Praying quietly for courage, truth stood tall with a calm and respectful voice.',
    prayerTa: 'தைரியத்திற்காக மெதுவாக ஜெபித்து, அமைதியாகவும் உறுதியாகவும் உண்மையைப் பேசினார்கள்.',
    action: 'speak',
    emotion: 'brave',
  },
  {
    id: 'rushing_river',
    setupEn: 'A rushing blue stream blocked the afternoon path before they could reach Grandma’s house.',
    setupTa: 'பாட்டி வீட்டிற்குச் செல்லும் வழியில் வேகமாக ஓடும் ஆறு பாதையை மறித்தது.',
    risingEn: 'Stepping stones looked slippery, and worried whispers echoed along the riverbank.',
    risingTa: 'நதிக்கரைக் கற்கள் வழுக்கலாகத் தெரிந்ததால், எப்படித் தாண்டுவது என்று தயங்கினார்கள்.',
    prayerEn: 'Holding hands together and praying for guidance, they looked carefully for God’s way.',
    prayerTa: 'கைகோர்த்து ஜெபம் செய்து, கடவுள் காட்டும் பாதுகாப்பான வழியைத் தேடினார்கள்.',
    action: 'walk',
    emotion: 'curious',
  },
];

const TURNING_POINTS: TurningPointSeed[] = [
  {
    id: 'calm_light',
    climaxEn: 'Suddenly, warm golden light parted the clouds and hushed the howling wind into a gentle breeze!',
    climaxTa: 'திடீரென்று பொன்னிற ஒளி மேகங்களைப் பிரித்து, பலத்த காற்றை மெல்லிய தென்றலாக மாற்றியது!',
    solutionEn: 'Every worried heart cheered with relief as safe sunshine warmed the whole path.',
    solutionTa: 'பாதுகாப்பான சூரிய ஒளி பரவியதும், எல்லோரும் நிம்மதியோடு கைதட்டி மகிழ்ந்தார்கள்.',
    action: 'jump',
    particles: 'sunbeams',
  },
  {
    id: 'overflowing_love',
    climaxEn: 'Right before their eyes, that small humble gift multiplied until every single basket overflowed!',
    climaxTa: 'எல்லோரும் பார்க்கும்போதே, அந்தச் சிறிய கூடை உணவு குறையாமல் நிறைந்து வழிந்தது!',
    solutionEn: 'Neighbors shared gladly together, and even twelve extra baskets remained afterward!',
    solutionTa: 'எல்லோரும் மகிழ்ச்சியோடு பகிர்ந்து உண்டார்கள்; மீதியும் பன்னிரண்டு கூடைகள் கிடைத்தன!',
    action: 'wave',
    particles: 'sparkles',
  },
  {
    id: 'rainbow_promise',
    climaxEn: 'A brilliant seven-color rainbow arched across the sky, sparkling like a heavenly smile!',
    climaxTa: 'வானத்தின் ஒரு முனையிலிருந்து மறுமுனை வரை ஏழு நிற வானவில் பிரகாசமாகத் தோன்றியது!',
    solutionEn: 'Everyone knew immediately that God heard their prayer and kept every promise.',
    solutionTa: 'கடவுள் நம் ஜெபத்தைக் கேட்டு தம் வாக்குறுதியைக் காத்தார் என்று எல்லோரும் அறிந்தார்கள்.',
    action: 'jump',
    particles: 'rainbow_mist',
  },
  {
    id: 'found_lamb_joy',
    climaxEn: 'Just behind a mossy olive bush, two bright little ears popped up—the lost lamb was found safe!',
    climaxTa: 'ஒலிவப் புதருக்குப் பின்னால் அந்தச் சின்ன ஆட்டுக்குட்டி பாதுகாப்பாகக் கிடைத்துவிட்டது!',
    solutionEn: 'Lifting the happy lamb gently home, friends sang a joyful song of thanksgiving.',
    solutionTa: 'மகிழ்ச்சியோடு அந்த ஆட்டுக்குட்டியைத் தூக்கிக் கொண்டு நன்றியின் பாடல் பாடினார்கள்.',
    action: 'shepherd',
    particles: 'manna_glow',
  },
  {
    id: 'forgiving_embrace',
    climaxEn: 'With a warm smile and open arms, the honest words "I forgive you" melted every tear away!',
    climaxTa: 'அன்பான புன்னகையுடன் "நான் உன்னை மன்னிக்கிறேன்" என்றதும், கண்ணீர் எல்லாம் மறைந்தது!',
    solutionEn: 'Old hurts turned into laughter as true friendship grew twice as strong as before.',
    solutionTa: 'பழைய வருத்தங்கள் மறைய, உண்மையான நட்பு முன்பை விட இரண்டு மடங்கு வலிமையானது.',
    action: 'wave',
    particles: 'fireflies',
  },
  {
    id: 'brave_victory',
    climaxEn: 'Step by step, God’s wisdom opened a bright, sturdy bridge right across the hardest moment!',
    climaxTa: 'ஒவ்வொரு அடியாக முன்னேறியபோது, கடினமான சூழலைத் தாண்ட கடவுள் பாதுகாப்பான வழியைத் திறந்தார்!',
    solutionEn: 'Even the doubters clapped in amazement, learning that faith beats fear every time.',
    solutionTa: 'சந்தேகப்பட்டவர்களும் ஆச்சரியப்பட்டுக் கைதட்டினார்கள்; பயத்தை விட விசுவாசம் பெரியது என்று கற்றார்கள்.',
    action: 'run',
    particles: 'sparkles',
  },
];

const LESSONS: LessonSeed[] = [
  {
    id: 'courage_faith',
    en: 'Faith and courage turn small kids into bright heroes when we trust God!',
    ta: 'கடவுளை நம்பும்போது விசுவாசமும் தைரியமும் சிறுவர்களையும் பெரிய நாயகர்களாக்கும்!',
    verse: 'Joshua 1:9',
    endingEn: 'Be brave, pray boldly, and shine God’s light everywhere you go today!',
    endingTa: 'தைரியமாக இருங்கள், ஜெபியுங்கள், இன்று எங்கும் கடவுளின் ஒளியை வீசுங்கள்!',
  },
  {
    id: 'kindness_friendship',
    en: 'Kindness and true friendship multiply whatever little we share with love.',
    ta: 'அன்பான கருணையும் உண்மையான நட்பும் நாம் பகிரும் சிறியதையும் பெருகச் செய்யும்.',
    verse: 'Hebrews 13:16',
    endingEn: 'Share a warm smile and a helping hand with a friend or family member today!',
    endingTa: 'இன்று உங்கள் நண்பர் அல்லது குடும்பத்தாருக்கு அன்பான புன்னகையையும் உதவியையும் கொடுங்கள்!',
  },
  {
    id: 'prayer_forgiveness',
    en: 'Prayer brings God’s peace, and forgiveness makes every heart brand new.',
    ta: 'ஜெபம் கடவுளின் அமைதியைத் தரும்; மன்னிப்பு நம் இதயத்தைப் புதிதாக்கும்.',
    verse: 'Ephesians 4:32',
    endingEn: 'Talk to God like your best friend today, and always choose a forgiving heart!',
    endingTa: 'கடவுளிடம் நண்பரைப் போலப் பேசி, எப்போதும் மன்னிக்கும் இதயத்தோடு வாழுங்கள்!',
  },
  {
    id: 'god_cares',
    en: 'God hears every prayer, cares for family and animals, and never leaves us alone.',
    ta: 'கடவுள் நம் ஜெபத்தைக் கேட்டு குடும்பத்தையும் உயிரினங்களையும் அன்போடு காக்கிறார்.',
    verse: 'Psalm 145:18',
    endingEn: 'Thank God tonight for His faithful love, and see you in our next Bible story!',
    endingTa: 'கடவுளின் அன்பிற்கு நன்றி சொல்லுங்கள்; அடுத்த வேதாகமக் கதையில் சந்திப்போம்!',
  },
];

const TITLE_PREFIX_EN = [
  'The Secret of',
  'Brave Adventure:',
  'God’s Miracle with',
  'Heart of Kindness:',
  'Prayer & Courage:',
  'Faith Journey:',
];

const TITLE_PREFIX_TA = [
  'அற்புதக் கதை:',
  'தைரியப் பயணம்:',
  'கடவுளின் அதிசயம்:',
  'அன்பின் கதை:',
  'ஜெபமும் தைரியமும்:',
  'விசுவாசப் பயணம்:',
];

const CAMERA_CYCLE: CameraShot[] = [
  'establishing',
  'medium_follow',
  'close_up',
  'low_angle_hero',
  'orbit',
];

const KEN_BURNS_CYCLE: KenBurnsEffect[] = [
  'zoom_in',
  'pan_right',
  'zoom_out',
  'pan_left',
];

function computeHash(parts: string[]): string {
  return parts.join('::').toLowerCase().replace(/[^a-z0-9:_-]/g, '');
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Estimates crisp spoken duration at -8% to -10% Edge-TTS pace (~2.35 words/sec)
 * + 0.2s transition buffer, keeping every scene strictly 3–6 seconds.
 */
function calculateSyncedSceneDuration(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const speechSec = Math.min(5.6, Math.max(2.9, words / 2.35));
  return Number((speechSec + 0.2).toFixed(2));
}

export interface GenerateStoryOptions {
  format: VideoFormat;
  category?: StoryCategory | 'Any';
  language: LanguageCode;
  voice: VoicePreset;
  existingHashes?: Set<string>;
}

interface RawBeat {
  headingEn: string;
  headingTa: string;
  narrationEn: string;
  narrationTa: string;
  visualBeat: string;
  action: CharacterAction;
  emotion: 'joyful' | 'curious' | 'brave' | 'peaceful' | 'amazed';
  cameraShot?: CameraShot;
  particles?: ParticleEffect;
}

export function generateUniqueBibleStory(options: GenerateStoryOptions): BibleStory {
  const {
    format,
    category = 'Any',
    language,
    voice,
    existingHashes = new Set<string>(),
  } = options;

  const chosenCategory: StoryCategory =
    category === 'Any' ? pickRandom(STORY_CATEGORIES) : category;

  const eligibleHeroes = HEROES.filter((h) => h.categories.includes(chosenCategory));
  const heroPool = eligibleHeroes.length > 0 ? eligibleHeroes : HEROES;

  let hero = pickRandom(heroPool);
  let setting = pickRandom(SETTINGS);
  let conflict = pickRandom(CONFLICTS);
  let turning = pickRandom(TURNING_POINTS);
  let lesson = pickRandom(LESSONS);
  let prefixIdx = Math.floor(Math.random() * TITLE_PREFIX_EN.length);

  let storyHash = computeHash([
    format,
    chosenCategory,
    hero.id,
    setting.id,
    conflict.id,
    turning.id,
    lesson.id,
  ]);

  for (let attempt = 0; attempt < 100; attempt++) {
    if (!existingHashes.has(storyHash)) break;
    hero = pickRandom(heroPool);
    setting = pickRandom(SETTINGS);
    conflict = pickRandom(CONFLICTS);
    turning = pickRandom(TURNING_POINTS);
    lesson = pickRandom(LESSONS);
    prefixIdx = (prefixIdx + 1) % TITLE_PREFIX_EN.length;
    storyHash = computeHash([
      format,
      chosenCategory,
      hero.id,
      setting.id,
      conflict.id,
      turning.id,
      lesson.id,
    ]);
  }

  if (existingHashes.has(storyHash)) {
    storyHash = `${storyHash}::v${Date.now().toString(36)}`;
  }

  const title = `${TITLE_PREFIX_EN[prefixIdx]} ${hero.nameEn} in ${setting.nameEn}`;
  const titleTa = `${TITLE_PREFIX_TA[prefixIdx]} ${hero.nameTa} (${setting.nameTa})`;

  const beats =
    format === 'shorts'
      ? buildShortsBeats(chosenCategory, hero, setting, conflict, turning, lesson)
      : format === 'video'
        ? buildVideoBeats(chosenCategory, hero, setting, conflict, turning, lesson)
        : buildImageStoryBeats(chosenCategory, hero, setting, conflict, turning, lesson);

  const scenes: StoryScene[] = beats.map((beat, idx) => {
    const narrationForDuration = language === 'ta' ? beat.narrationTa : beat.narrationEn;
    const durationSeconds = calculateSyncedSceneDuration(narrationForDuration);
    return {
      id: `scene-${idx + 1}`,
      index: idx + 1,
      heading: beat.headingEn,
      headingTa: beat.headingTa,
      narrationEn: beat.narrationEn,
      narrationTa: beat.narrationTa,
      durationSeconds,
      characterAction: beat.action,
      emotion: beat.emotion,
      environment: setting.env,
      cameraShot: beat.cameraShot ?? CAMERA_CYCLE[idx % CAMERA_CYCLE.length],
      particleEffect: beat.particles ?? (idx >= Math.floor(beats.length / 2) ? turning.particles : setting.particles),
      kenBurns: KEN_BURNS_CYCLE[idx % KEN_BURNS_CYCLE.length],
      propType: hero.prop,
      tunicColor: hero.tunicColor,
      sashColor: hero.sashColor,
      imagePrompt: `Vibrant Pixar-style 3D children's Bible storybook frame ${idx + 1}: ${hero.nameEn} in ${setting.visualPrompt}, ${beat.visualBeat}, expressive joyful kid-friendly faces, warm rim lighting, 16:9, no text`,
    };
  });

  const totalDuration = Math.round(
    scenes.reduce((sum, s) => sum + s.durationSeconds, 0)
  );

  const now = new Date().toISOString();

  return {
    id: `story_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    storyHash,
    title,
    titleTa,
    category: chosenCategory,
    format,
    language,
    voice,
    durationSeconds: totalDuration,
    resolution: format === 'shorts' ? '1080x1920' : '1920x1080',
    status: 'draft',
    bibleReference: hero.reference,
    moralLesson: lesson.en,
    moralLessonTa: lesson.ta,
    characterName: language === 'ta' ? hero.nameTa : hero.nameEn,
    settingName: language === 'ta' ? setting.nameTa : setting.nameEn,
    scenes,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * SHORTS (30-60s): 9 crisp scenes (3.5 - 5.5s each)
 * Hook (0-5s) -> Setup (5-15s) -> Challenge (15-35s) -> Resolution (35-50s) -> Lesson (50-60s)
 */
function buildShortsBeats(
  category: StoryCategory,
  hero: HeroSeed,
  setting: SettingSeed,
  conflict: ConflictSeed,
  turning: TurningPointSeed,
  lesson: LessonSeed
): RawBeat[] {
  return [
    {
      headingEn: 'Hook',
      headingTa: 'தொடக்கக் கேள்வி',
      narrationEn: hero.hookEn,
      narrationTa: hero.hookTa,
      visualBeat: 'close-up curious smile beckoning viewers closer',
      action: 'wave',
      emotion: 'curious',
      cameraShot: 'close_up',
    },
    {
      headingEn: 'Story Setup',
      headingTa: 'கதை அறிமுகம்',
      narrationEn: `Early one morning in ${setting.nameEn}, ${hero.nameEn} walked happily with friends.`,
      narrationTa: `${setting.nameTa} பகுதியில் ஒரு காலை வேளையில் ${hero.nameTa} நண்பர்களுடன் மகிழ்ச்சியாக நடந்தார்.`,
      visualBeat: 'walking joyfully through sunlit scenery with cute lamb',
      action: 'walk',
      emotion: 'joyful',
      cameraShot: 'establishing',
    },
    {
      headingEn: 'Values in Action',
      headingTa: 'அன்பும் நட்பும்',
      narrationEn: `Today’s ${category.toLowerCase()} story from ${hero.reference} starts with kindness and faith.`,
      narrationTa: `${hero.reference} வேதப் பகுதியின் இந்தக் கதை அன்போடும் நம்பிக்கையோடும் தொடங்குகிறது.`,
      visualBeat: 'sharing a friendly smile and helping companion',
      action: 'speak',
      emotion: 'joyful',
      cameraShot: 'medium_follow',
    },
    {
      headingEn: 'The Challenge Begins',
      headingTa: 'திடீர் சவால்',
      narrationEn: conflict.setupEn,
      narrationTa: conflict.setupTa,
      visualBeat: 'noticing sudden trouble with wide expressive eyes',
      action: conflict.action,
      emotion: conflict.emotion,
      cameraShot: 'low_angle_hero',
    },
    {
      headingEn: 'Facing Fear',
      headingTa: 'பயத்தை வெல்லுதல்',
      narrationEn: conflict.risingEn,
      narrationTa: conflict.risingTa,
      visualBeat: 'friends looking worried while hero stands steady',
      action: 'speak',
      emotion: 'brave',
      cameraShot: 'medium_follow',
    },
    {
      headingEn: 'Prayer of Faith',
      headingTa: 'விசுவாச ஜெபம்',
      narrationEn: conflict.prayerEn,
      narrationTa: conflict.prayerTa,
      visualBeat: 'folding hands peacefully in prayer under warm golden glow',
      action: 'pray',
      emotion: 'peaceful',
      cameraShot: 'close_up',
    },
    {
      headingEn: 'The Miracle',
      headingTa: 'கடவுளின் அற்புதம்',
      narrationEn: turning.climaxEn,
      narrationTa: turning.climaxTa,
      visualBeat: 'joyful leap as glowing particles fill the sky',
      action: turning.action,
      emotion: 'amazed',
      cameraShot: 'orbit',
      particles: turning.particles,
    },
    {
      headingEn: 'Happy Resolution',
      headingTa: 'மகிழ்ச்சியான முடிவு',
      narrationEn: turning.solutionEn,
      narrationTa: turning.solutionTa,
      visualBeat: 'celebrating together with bright laughter and hugs',
      action: 'jump',
      emotion: 'joyful',
      cameraShot: 'establishing',
      particles: turning.particles,
    },
    {
      headingEn: 'Bible Lesson',
      headingTa: 'வேதப் பாடம்',
      narrationEn: `${lesson.en} ${lesson.endingEn}`,
      narrationTa: `${lesson.ta} ${lesson.endingTa}`,
      visualBeat: 'waving cheerfully to kids with glowing rainbow light',
      action: 'wave',
      emotion: 'joyful',
      cameraShot: 'close_up',
      particles: 'sparkles',
    },
  ];
}

/**
 * VIDEO (1-2 min): 16 tight, dynamic scenes (4 - 5.5s each = ~75-88s)
 */
function buildVideoBeats(
  category: StoryCategory,
  hero: HeroSeed,
  setting: SettingSeed,
  conflict: ConflictSeed,
  turning: TurningPointSeed,
  lesson: LessonSeed
): RawBeat[] {
  return [
    {
      headingEn: 'Exciting Opening',
      headingTa: 'உற்சாகத் தொடக்கம்',
      narrationEn: hero.hookEn,
      narrationTa: hero.hookTa,
      visualBeat: 'greeting children warmly with energetic wave',
      action: 'wave',
      emotion: 'curious',
      cameraShot: 'close_up',
    },
    {
      headingEn: 'Meet Our Hero',
      headingTa: 'கதையின் நாயகன்',
      narrationEn: `Meet ${hero.nameEn}, who loved God deeply in ${setting.nameEn}.`,
      narrationTa: `${setting.nameTa} பகுதியில் கடவுளை மிகவும் நேசித்த ${hero.nameTa}-வைச் சந்தியுங்கள்.`,
      visualBeat: 'character portrait smiling proudly in bright morning light',
      action: 'speak',
      emotion: 'joyful',
      cameraShot: 'medium_follow',
    },
    {
      headingEn: 'Faithful Morning',
      headingTa: 'நம்பிக்கையான காலை',
      narrationEn: `Every sunrise began with a thankful prayer and a cheerful song of praise.`,
      narrationTa: `ஒவ்வொரு காலையும் நன்றியின் ஜெபத்தோடும் மகிழ்ச்சியான பாடலோடும் தொடங்கியது.`,
      visualBeat: 'walking along morning hillside singing joyfully',
      action: 'walk',
      emotion: 'peaceful',
      cameraShot: 'establishing',
    },
    {
      headingEn: 'Friends & Family',
      headingTa: 'குடும்பமும் நட்பும்',
      narrationEn: `Neighbors and little lambs loved spending time together learning ${category.toLowerCase()}.`,
      narrationTa: `அக்கம்பக்கத்தாரும் சின்ன ஆட்டுக்குட்டிகளும் ஒன்றாகக் கூடி நல்ல பண்புகளைக் கற்றார்கள்.`,
      visualBeat: 'walking beside cheerful lamb and village friends',
      action: 'shepherd',
      emotion: 'joyful',
      cameraShot: 'orbit',
    },
    {
      headingEn: 'Kindness First',
      headingTa: 'முதலில் கருணை',
      narrationEn: `Even in small tasks, helping family and forgiving friends came first every single day.`,
      narrationTa: `சிறிய வேலைகளிலும் குடும்பத்திற்கு உதவுவதும் நண்பர்களை மன்னிப்பதும் முதலிடம் பெற்றன.`,
      visualBeat: 'lending a friendly hand in warm courtyard',
      action: 'wave',
      emotion: 'joyful',
      cameraShot: 'medium_follow',
    },
    {
      headingEn: 'A Sudden Problem',
      headingTa: 'திடீர் சவால்',
      narrationEn: conflict.setupEn,
      narrationTa: conflict.setupTa,
      visualBeat: 'noticing unexpected obstacle as sky shifts',
      action: conflict.action,
      emotion: conflict.emotion,
      cameraShot: 'low_angle_hero',
    },
    {
      headingEn: 'Worried Hearts',
      headingTa: 'கவலைப்பட்ட நண்பர்கள்',
      narrationEn: conflict.risingEn,
      narrationTa: conflict.risingTa,
      visualBeat: 'pausing carefully as wind blows across the landscape',
      action: 'speak',
      emotion: 'curious',
      cameraShot: 'close_up',
    },
    {
      headingEn: 'Remembering Scripture',
      headingTa: 'வேத வசன நினைவு',
      narrationEn: `${hero.nameEn} remembered God’s promise in ${hero.reference} and chose courage over worry.`,
      narrationTa: `${hero.reference} வசனத்தை நினைத்த ${hero.nameTa}, கவலையை விட்டுத் தைரியத்தைத் தேர்ந்தெடுத்தார்.`,
      visualBeat: 'standing tall with brave gentle smile',
      action: 'speak',
      emotion: 'brave',
      cameraShot: 'low_angle_hero',
    },
    {
      headingEn: 'Turning to Prayer',
      headingTa: 'ஜெபத்தின் நேரம்',
      narrationEn: conflict.prayerEn,
      narrationTa: conflict.prayerTa,
      visualBeat: 'bowing head with folded hands in peaceful golden beam',
      action: 'pray',
      emotion: 'peaceful',
      cameraShot: 'close_up',
    },
    {
      headingEn: 'Stepping Forward',
      headingTa: 'தைரியமான அடி',
      narrationEn: `With faith in God, ${hero.nameEn} took the very first brave step forward!`,
      narrationTa: `கடவுளின் மேல் வைத்த நம்பிக்கையோடு ${hero.nameTa} முதல் அடியை முன்னே வைத்தார்!`,
      visualBeat: 'running energetically forward along the bright path',
      action: 'run',
      emotion: 'brave',
      cameraShot: 'medium_follow',
    },
    {
      headingEn: 'God Answers',
      headingTa: 'கடவுளின் பதில்',
      narrationEn: turning.climaxEn,
      narrationTa: turning.climaxTa,
      visualBeat: 'golden miracle shimmering across the sky',
      action: turning.action,
      emotion: 'amazed',
      cameraShot: 'orbit',
      particles: turning.particles,
    },
    {
      headingEn: 'Joyful Solution',
      headingTa: 'மகிழ்ச்சியான தீர்வு',
      narrationEn: turning.solutionEn,
      narrationTa: turning.solutionTa,
      visualBeat: 'leaping happily surrounded by glowing sparkles',
      action: 'jump',
      emotion: 'joyful',
      cameraShot: 'establishing',
      particles: turning.particles,
    },
    {
      headingEn: 'Forgiveness & Love',
      headingTa: 'மன்னிப்பும் அன்பும்',
      narrationEn: `Friends hugged warmly, showing forgiveness, kindness, and teamwork to everyone watching.`,
      narrationTa: `நண்பர்கள் அன்போடு கட்டிப்பிடித்து, மன்னிப்பையும் கருணையையும் காட்டினார்கள்.`,
      visualBeat: 'waving warmly with companions in sunset glow',
      action: 'wave',
      emotion: 'joyful',
      cameraShot: 'medium_follow',
      particles: 'sparkles',
    },
    {
      headingEn: 'Thankful Celebration',
      headingTa: 'நன்றி கொண்டாட்டம்',
      narrationEn: `Even the little lambs jumped joyfully under the bright sky of thanksgiving!`,
      narrationTa: `சின்ன ஆட்டுக்குட்டிகளும் திறந்த வானத்தின் கீழ் நன்றியோடு துள்ளிக் குதித்தன!`,
      visualBeat: 'playful lamb hopping beside smiling hero',
      action: 'shepherd',
      emotion: 'joyful',
      cameraShot: 'orbit',
      particles: 'sunbeams',
    },
    {
      headingEn: 'Today’s Bible Lesson',
      headingTa: 'இன்றைய வேதப் பாடம்',
      narrationEn: `${lesson.en} Remember ${lesson.verse} in your heart!`,
      narrationTa: `${lesson.ta} ${lesson.verse} வசனத்தை இதயத்தில் பதிய வையுங்கள்!`,
      visualBeat: 'speaking kindly directly to kids at home',
      action: 'speak',
      emotion: 'peaceful',
      cameraShot: 'close_up',
      particles: 'manna_glow',
    },
    {
      headingEn: 'Bright Goodbye',
      headingTa: 'மகிழ்ச்சி வாழ்த்து',
      narrationEn: lesson.endingEn,
      narrationTa: lesson.endingTa,
      visualBeat: 'cheerful goodbye wave as golden stars shimmer',
      action: 'wave',
      emotion: 'joyful',
      cameraShot: 'establishing',
      particles: 'sparkles',
    },
  ];
}

/**
 * IMAGE BASED VIDEO (4-6 min): 46 unique, detailed storybook micro-scenes (4.5-5.6s each = ~235-265s)
 * Zero repeated sentences, zero filler, full multi-chapter children's Bible narrative!
 */
function buildImageStoryBeats(
  category: StoryCategory,
  hero: HeroSeed,
  setting: SettingSeed,
  conflict: ConflictSeed,
  turning: TurningPointSeed,
  lesson: LessonSeed
): RawBeat[] {
  const scenes: RawBeat[] = [
    // Chapter 1: Awakening in the Biblical World (9 scenes)
    {
      headingEn: 'Ch 1 · Story Hook',
      headingTa: 'பகுதி 1 · தொடக்கம்',
      narrationEn: hero.hookEn,
      narrationTa: hero.hookTa,
      visualBeat: 'wide golden morning reveal with curious hero smiling',
      action: 'wave',
      emotion: 'curious',
    },
    {
      headingEn: 'Ch 1 · Morning Light',
      headingTa: 'பகுதி 1 · காலை ஒளி',
      narrationEn: `Golden sunlight spilled across ${setting.nameEn} as birds sang their very first morning song.`,
      narrationTa: `${setting.nameTa} பகுதியில் காலை வெயில் பரவியதும் பறவைகள் இனிமையாகப் பாடின.`,
      visualBeat: 'golden sunrise rays breaking over gentle hills and trees',
      action: 'walk',
      emotion: 'peaceful',
    },
    {
      headingEn: 'Ch 1 · Meet the Hero',
      headingTa: 'பகுதி 1 · நாயகன் அறிமுகம்',
      narrationEn: `Here lived ${hero.nameEn}, known throughout the town for a cheerful smile and kind heart.`,
      narrationTa: `இங்கே மகிழ்ச்சியான புன்னகையும் அன்பான இதயமும் கொண்ட ${hero.nameTa} வாழ்ந்து வந்தார்.`,
      visualBeat: 'friendly portrait smiling warmly in traditional colorful tunic',
      action: 'speak',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 1 · Morning Prayer',
      headingTa: 'பகுதி 1 · காலை ஜெபம்',
      narrationEn: `Before breakfast even cooled, ${hero.nameEn} thanked God for family, health, and a new day.`,
      narrationTa: `காலை உணவிற்கு முன்பே குடும்பத்திற்கும் புதிய நாளுக்கும் கடவுளுக்கு நன்றி சொன்னார்.`,
      visualBeat: 'peaceful morning prayer beside open window light',
      action: 'pray',
      emotion: 'peaceful',
    },
    {
      headingEn: 'Ch 1 · Family Chores',
      headingTa: 'பகுதி 1 · குடும்ப உதவி',
      narrationEn: `Helping Mom and Dad sweep the doorway and carry fresh water brought joy to the whole house.`,
      narrationTa: `அம்மா அப்பாவுக்குத் தண்ணீர் எடுத்து வந்து வீட்டு வேலைகளில் உதவுவது மகிழ்ச்சி தந்தது.`,
      visualBeat: 'carrying woven basket cheerfully near warm stone home',
      action: 'walk',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 1 · Gentle Animals',
      headingTa: 'பகுதி 1 · சின்ன விலங்குகள்',
      narrationEn: `Outside the gate, a fluffy little lamb hopped eagerly up to say good morning!`,
      narrationTa: `வாசலுக்கு வெளியே ஒரு சின்ன ஆட்டுக்குட்டி துள்ளிக் குதித்து காலை வணக்கம் சொன்னது!`,
      visualBeat: 'fluffy lamb bouncing playfully beside smiling hero',
      action: 'shepherd',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 1 · Learning Scripture',
      headingTa: 'பகுதி 1 · வேத வாசிப்பு',
      narrationEn: `Grandparents loved reading ${hero.reference} aloud, teaching timeless lessons of ${category.toLowerCase()}.`,
      narrationTa: `தாத்தா பாட்டி ${hero.reference} வசனங்களைப் படித்து, நல்ல மதிப்பீடுகளைக் கற்றுக் கொடுத்தார்கள்.`,
      visualBeat: 'listening intently beside glowing scroll and oil lamp',
      action: 'speak',
      emotion: 'curious',
    },
    {
      headingEn: 'Ch 1 · Meeting Friends',
      headingTa: 'பகுதி 1 · நண்பர்கள் சந்திப்பு',
      narrationEn: `Down the cobblestone path, close friends waved eagerly for today’s exciting walk.`,
      narrationTa: `பாதையின் கீழே நெருங்கிய நண்பர்கள் இன்றைய பயணத்திற்காக உற்சாகமாகக் கை அசைத்தார்கள்.`,
      visualBeat: 'waving cheerfully toward approaching village friends',
      action: 'wave',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 1 · Ready to Go',
      headingTa: 'பகுதி 1 · பயணத் தொடக்கம்',
      narrationEn: `With bright eyes and kind intentions, the little group set off together under open skies.`,
      narrationTa: `நல்ல எண்ணத்தோடும் பிரகாசமான கண்களோடும் எல்லோரும் ஒன்றாகப் புறப்பட்டார்கள்.`,
      visualBeat: 'group setting out happily along sunlit trail',
      action: 'walk',
      emotion: 'joyful',
    },

    // Chapter 2: The Journey & Everyday Kindness (9 scenes)
    {
      headingEn: 'Ch 2 · Blooming Trail',
      headingTa: 'பகுதி 2 · மலர்ப் பாதை',
      narrationEn: `Wildflowers nodded along the hillside while golden butterflies danced above the grass.`,
      narrationTa: `மலைச்சரிவில் காட்டுப்பூக்கள் அசைய, வண்ணத்துப்பூச்சிகள் புல்வெளி மேல் பறந்தன.`,
      visualBeat: 'colorful wildflowers and butterflies glowing in sunlight',
      action: 'walk',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 2 · Sharing Water',
      headingTa: 'பகுதி 2 · தண்ணீர் பகிர்தல்',
      narrationEn: `When a younger friend felt tired, ${hero.nameEn} gladly shared cool water first.`,
      narrationTa: `சின்ன நண்பர் சோர்வானபோது, முதலில் குளிர்ந்த தண்ணீரைப் பகிர்ந்து கொடுத்தார்.`,
      visualBeat: 'offering kind help to tired companion on trail',
      action: 'speak',
      emotion: 'peaceful',
    },
    {
      headingEn: 'Ch 2 · Caring for Birds',
      headingTa: 'பகுதி 2 · பறவைகளுக்கு உணவு',
      narrationEn: `Tossing tiny crumbs for hungry sparrows showed how God cares for every creature.`,
      narrationTa: `சிறிய குருவிகளுக்குத் தானியம் போட்டு, கடவுளின் அன்பை நினைத்து மகிழ்ந்தார்கள்.`,
      visualBeat: 'smiling as cheerful birds gather near outstretched hand',
      action: 'wave',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 2 · Teamwork Song',
      headingTa: 'பகுதி 2 · கூட்டுப் பாடல்',
      narrationEn: `Singing cheerful psalms made steep hills feel half as tall and twice as fun!`,
      narrationTa: `மகிழ்ச்சியான சங்கீதப் பாடல்கள் பாடியதால், உயர்ந்த மலையும் எளிதாகத் தெரிந்தது!`,
      visualBeat: 'walking energetically in step with musical glow',
      action: 'walk',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 2 · Helping an Elder',
      headingTa: 'பகுதி 2 · பெரியவருக்கு உதவி',
      narrationEn: `Spotting an elderly neighbor carrying firewood, they hurried over to lighten the load.`,
      narrationTa: `வயதான அயலார் விறகு சுமப்பதைப் பார்த்து, ஓடிச் சென்று சுமையைப் பகிர்ந்து கொண்டார்கள்.`,
      visualBeat: 'running kindly to help neighbor carry basket',
      action: 'run',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 2 · Grateful Smiles',
      headingTa: 'பகுதி 2 · நன்றிப் புன்னகை',
      narrationEn: `“God bless your kind hearts!” the neighbor beamed, handing over sweet figs in thanks.`,
      narrationTa: `“கடவுள் உங்கள் அன்பான இதயத்தை ஆசீர்வதிப்பாராக!” என்று சொல்லி இனிப்புப் பழம் கொடுத்தார்.`,
      visualBeat: 'smiling neighbor blessing children beneath olive tree',
      action: 'wave',
      emotion: 'peaceful',
    },
    {
      headingEn: 'Ch 2 · Choosing Patience',
      headingTa: 'பகுதி 2 · பொறுமைத் தேர்வு',
      narrationEn: `When someone accidentally bumped a basket, patience smiled instead of shouting back.`,
      narrationTa: `தற்செயலாகக் கூடை தட்டியபோதும், கோபப்படாமல் பொறுமையோடு புன்னகைத்தார்கள்.`,
      visualBeat: 'calm gentle expression reassuring nervous friend',
      action: 'speak',
      emotion: 'peaceful',
    },
    {
      headingEn: 'Ch 2 · Midday Shade',
      headingTa: 'பகுதி 2 · மதிய நிழல்',
      narrationEn: `Resting beneath cool olive branches, they talked about how God notices every kind deed.`,
      narrationTa: `குளிர்ந்த ஒலிவ மர நிழலில் அமர்ந்து, கடவுள் நம் ஒவ்வொரு நற்செயலையும் பார்க்கிறார் எனப் பேசினார்கள்.`,
      visualBeat: 'peaceful rest under ancient olive branches with dappled light',
      action: 'shepherd',
      emotion: 'peaceful',
    },
    {
      headingEn: 'Ch 2 · Calm Before the Test',
      headingTa: 'பகுதி 2 · சோதனைக்கு முன்',
      narrationEn: `None of them guessed that an unforgettable test of faith was just around the bend!`,
      narrationTa: `அடுத்த திருப்பத்தில் ஒரு மறக்க முடியாத விசுவாசச் சோதனை காத்திருந்தது அவர்களுக்குத் தெரியாது!`,
      visualBeat: 'looking toward distant horizon as clouds begin to gather',
      action: 'walk',
      emotion: 'curious',
    },

    // Chapter 3: The Unexpected Challenge (9 scenes)
    {
      headingEn: 'Ch 3 · Sudden Shift',
      headingTa: 'பகுதி 3 · திடீர் மாற்றம்',
      narrationEn: conflict.setupEn,
      narrationTa: conflict.setupTa,
      visualBeat: 'dramatic shifting sky and wind swirling leaves',
      action: conflict.action,
      emotion: conflict.emotion,
    },
    {
      headingEn: 'Ch 3 · Rising Worry',
      headingTa: 'பகுதி 3 · வளரும் கவலை',
      narrationEn: conflict.risingEn,
      narrationTa: conflict.risingTa,
      visualBeat: 'companions huddled close looking anxious',
      action: 'speak',
      emotion: 'curious',
    },
    {
      headingEn: 'Ch 3 · Tempting Shortcut',
      headingTa: 'பகுதி 3 · தவறான யோசனை',
      narrationEn: `A loud voice nearby whispered, “Just quit and run away—nobody will blame a child!”`,
      narrationTa: `“விட்டுவிட்டு ஓடிவிடு, சிறுவர்களை யாரும் குறை சொல்ல மாட்டார்கள்” என்ற குரல் கேட்டது.`,
      visualBeat: 'hero pausing thoughtfully at crossroads in dim light',
      action: 'speak',
      emotion: 'brave',
    },
    {
      headingEn: 'Ch 3 · Listening Within',
      headingTa: 'பகுதி 3 · உள்ளத்தின் குரல்',
      narrationEn: `For one quiet second, ${hero.nameEn} felt butterflies fluttering inside their tummy.`,
      narrationTa: `ஒரு நொடி ${hero.nameTa}-வுக்கும் மனதில் சிறிய படபடப்பு தோன்றியது.`,
      visualBeat: 'close-up hand on heart taking steady breath',
      action: 'pray',
      emotion: 'curious',
    },
    {
      headingEn: 'Ch 3 · Remembering Truth',
      headingTa: 'பகுதி 3 · வேத வாக்கு',
      narrationEn: `Then a warm verse from ${hero.reference} sparkled brightly inside their memory!`,
      narrationTa: `உடனே ${hero.reference} வேத வசனம் மனதில் ஒளியாகப் பிரகாசித்தது!`,
      visualBeat: 'eyes lighting up with renewed hope and determination',
      action: 'speak',
      emotion: 'brave',
    },
    {
      headingEn: 'Ch 3 · Encouraging Friends',
      headingTa: 'பகுதி 3 · நண்பர்களுக்கு ஆறுதல்',
      narrationEn: `“Don’t be afraid!” ${hero.nameEn} cheered gently. “God is bigger than any scary problem!”`,
      narrationTa: `“பயப்படாதீர்கள்! எந்தப் பெரிய பிரச்சனையையும் விட நம் கடவுள் பெரியவர்!” என்று தேற்றினார்.`,
      visualBeat: 'encouraging fearful friends with warm confident smile',
      action: 'wave',
      emotion: 'brave',
    },
    {
      headingEn: 'Ch 3 · Holding Hands',
      headingTa: 'பகுதி 3 · கைகோர்த்த ஜெபம்',
      narrationEn: `Friends formed a circle, holding hands tightly so nobody felt lonely or forgotten.`,
      narrationTa: `யாரும் தனியாக உணராதபடி நண்பர்கள் எல்லோரும் வட்டமாகக் கைகோர்த்து நின்றார்கள்.`,
      visualBeat: 'circle of friends holding hands beneath dramatic sky',
      action: 'pray',
      emotion: 'peaceful',
    },
    {
      headingEn: 'Ch 3 · Honest Prayer',
      headingTa: 'பகுதி 3 · உண்மையான ஜெபம்',
      narrationEn: conflict.prayerEn,
      narrationTa: conflict.prayerTa,
      visualBeat: 'praying earnestly with warm golden glow descending',
      action: 'pray',
      emotion: 'peaceful',
    },
    {
      headingEn: 'Ch 3 · Brave First Step',
      headingTa: 'பகுதி 3 · தைரியமான அடி',
      narrationEn: `Opening their eyes with brand-new courage, ${hero.nameEn} stepped forward without looking back!`,
      narrationTa: `புதிய தைரியத்தோடு கண்களைத் திறந்து, பின்னால் திரும்பாமல் முன்னே அடியெடுத்து வைத்தார்!`,
      visualBeat: 'running bravely forward into golden light',
      action: 'run',
      emotion: 'brave',
    },

    // Chapter 4: Faith in Action & Miracle (10 scenes)
    {
      headingEn: 'Ch 4 · Faithful Effort',
      headingTa: 'பகுதி 4 · நம்பிக்கை முயற்சி',
      narrationEn: `Every careful step showed trust in God, even before the final answer appeared.`,
      narrationTa: `பதில் முழுமையாகத் தெரியும் முன்பே, ஒவ்வொரு அடியும் கடவுளின் மேல் உள்ள நம்பிக்கையைக் காட்டியது.`,
      visualBeat: 'walking steadily with lantern/staff shining ahead',
      action: 'walk',
      emotion: 'brave',
    },
    {
      headingEn: 'Ch 4 · Kindness Under Pressure',
      headingTa: 'பகுதி 4 · சோதனையிலும் அன்பு',
      narrationEn: `Even while hurrying, ${hero.nameEn} made sure the smallest friend stayed safe right beside them.`,
      narrationTa: `அவசரத்திலும் சின்ன நண்பர் பாதுகாப்பாக அருகில் வருவதை உறுதி செய்தார்.`,
      visualBeat: 'guiding little lamb and friend carefully along trail',
      action: 'shepherd',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 4 · Choosing Forgiveness',
      headingTa: 'பகுதி 4 · மன்னிக்கும் மனம்',
      narrationEn: `When a companion apologized for doubting earlier, forgiveness answered with a big warm hug!`,
      narrationTa: `முன்பு சந்தேகப்பட்ட நண்பர் மன்னிப்பு கேட்டதும், அன்பான அரவணைப்பால் மன்னித்தார்!`,
      visualBeat: 'warm forgiving smile healing friendship',
      action: 'wave',
      emotion: 'peaceful',
    },
    {
      headingEn: 'Ch 4 · First Spark of Hope',
      headingTa: 'பகுதி 4 · நம்பிக்கை ஒளி',
      narrationEn: `Wait—look up! A soft golden beam began shining right through the center of the clouds!`,
      narrationTa: `இதோ பாருங்கள்! மேகங்களின் நடுவே அழகான பொன்னிற ஒளிக்கீற்று தோன்றத் தொடங்கியது!`,
      visualBeat: 'radiant sunbeams piercing clouds onto upturned faces',
      action: 'speak',
      emotion: 'amazed',
    },
    {
      headingEn: 'Ch 4 · The Miracle Unfolds',
      headingTa: 'பகுதி 4 · அற்புதம் நிகழ்கிறது',
      narrationEn: turning.climaxEn,
      narrationTa: turning.climaxTa,
      visualBeat: 'spectacular glowing miracle lighting up the whole valley',
      action: turning.action,
      emotion: 'amazed',
      particles: turning.particles,
    },
    {
      headingEn: 'Ch 4 · Joyful Wonder',
      headingTa: 'பகுதி 4 · ஆச்சரிய மகிழ்ச்சி',
      narrationEn: `Mouths dropped open in pure wonder as God’s goodness turned worry into dancing joy!`,
      narrationTa: `கடவுளின் நன்மை கவலையை மகிழ்ச்சியாக மாற்றியதைக் கண்டு எல்லோரும் வியந்து போனார்கள்!`,
      visualBeat: 'leaping joyfully in sparkling light',
      action: 'jump',
      emotion: 'amazed',
      particles: turning.particles,
    },
    {
      headingEn: 'Ch 4 · Complete Solution',
      headingTa: 'பகுதி 4 · முழுமையான தீர்வு',
      narrationEn: turning.solutionEn,
      narrationTa: turning.solutionTa,
      visualBeat: 'peaceful bright valley fully restored with happy friends',
      action: 'wave',
      emotion: 'joyful',
      particles: turning.particles,
    },
    {
      headingEn: 'Ch 4 · Sharing the Blessing',
      headingTa: 'பகுதி 4 · ஆசீர்வாதப் பகிர்வு',
      narrationEn: `Instead of keeping the blessing alone, ${hero.nameEn} invited every neighbor to celebrate together!`,
      narrationTa: `கிடைத்த மகிழ்ச்சியைத் தனக்காக மட்டும் வைக்காமல், ஊராரையும் அழைத்துக் கொண்டாடினார்!`,
      visualBeat: 'waving neighbors over to join joyful feast',
      action: 'wave',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 4 · Happy Animals',
      headingTa: 'பகுதி 4 · விலங்குகளின் மகிழ்ச்சி',
      narrationEn: `Little lambs frisked in the clover while singing birds circled happily overhead.`,
      narrationTa: `சின்ன ஆட்டுக்குட்டிகள் புல்வெளியில் துள்ள, பறவைகள் வானில் வட்டமிட்டுப் பாடின.`,
      visualBeat: 'playful lambs and birds celebrating under rainbow glow',
      action: 'shepherd',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 4 · Praise Song',
      headingTa: 'பகுதி 4 · துதிப் பாடல்',
      narrationEn: `Everyone lifted joyful voices in a thankful song praising God’s faithful love.`,
      narrationTa: `கடவுளின் மாறாத அன்பைப் போற்றி எல்லோரும் ஒன்றாக நன்றிப் பாடல் பாடினார்கள்.`,
      visualBeat: 'singing happily together beneath golden sunset sky',
      action: 'jump',
      emotion: 'joyful',
    },

    // Chapter 5: Homeward Joy, Bible Lesson & Blessing (9 scenes)
    {
      headingEn: 'Ch 5 · Walking Home',
      headingTa: 'பகுதி 5 · வீடு திரும்புதல்',
      narrationEn: `As warm twilight painted the hills purple and gold, they walked cheerfully back home.`,
      narrationTa: `மாலை வானம் ஊதா மற்றும் பொன்னிறமாக மாறியபோது, மகிழ்ச்சியோடு வீடு திரும்பினார்கள்.`,
      visualBeat: 'walking home peacefully along glowing twilight path',
      action: 'walk',
      emotion: 'peaceful',
    },
    {
      headingEn: 'Ch 5 · Family Reunion',
      headingTa: 'பகுதி 5 · குடும்ப மகிழ்ச்சி',
      narrationEn: `Mom, Dad, and Grandparents smiled proudly hearing how faith and kindness won the day.`,
      narrationTa: `நம்பிக்கையும் அன்பும் வென்ற கதையைக் கேட்டு அம்மா அப்பா பெருமையோடு புன்னகைத்தார்கள்.`,
      visualBeat: 'warm lantern-lit family gathering sharing story',
      action: 'speak',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 5 · New Best Friends',
      headingTa: 'பகுதி 5 · புதிய நட்பு',
      narrationEn: `Even someone who once felt shy and left out now belonged to the happiest circle of friends!`,
      narrationTa: `தனிமையில் நின்ற நண்பரும் இப்போது மகிழ்ச்சியான நண்பர் கூட்டத்தில் ஒருவராக இணைந்தார்!`,
      visualBeat: 'diverse smiling friends laughing together warmly',
      action: 'wave',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 5 · Value of Faith',
      headingTa: 'பகுதி 5 · விசுவாசப் பாடம்',
      narrationEn: `First, trust God in prayer—because He always hears even the quietest whisper from a child.`,
      narrationTa: `முதலில் ஜெபத்தில் கடவுளை நம்புங்கள்—சிறுவர்களின் மெல்லிய ஜெபத்தையும் அவர் கேட்கிறார்.`,
      visualBeat: 'gentle glowing light over peaceful child praying',
      action: 'pray',
      emotion: 'peaceful',
    },
    {
      headingEn: 'Ch 5 · Value of Kindness',
      headingTa: 'பகுதி 5 · கருணையும் மன்னிப்பும்',
      narrationEn: `Second, choose kindness, forgiveness, and friendship everywhere—at home, at school, and at play.`,
      narrationTa: `இரண்டாவது, வீட்டிலும் பள்ளியிலும் விளையாட்டிலும் அன்பையும் மன்னிப்பையும் நட்பையும் காட்டுங்கள்.`,
      visualBeat: 'smiling hero gesturing warmly with glowing sparkles',
      action: 'speak',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 5 · Core Bible Lesson',
      headingTa: 'பகுதி 5 · முக்கிய வேதப் பாடம்',
      narrationEn: lesson.en,
      narrationTa: lesson.ta,
      visualBeat: 'close-up warm storytelling smile under starry golden sky',
      action: 'speak',
      emotion: 'peaceful',
    },
    {
      headingEn: 'Ch 5 · Memory Verse',
      headingTa: 'பகுதி 5 · மனப்பாட வசனம்',
      narrationEn: `Keep today’s treasure verse, ${lesson.verse}, tucked safely inside your heart all week long!`,
      narrationTa: `இந்த வாரம் முழுவதும் ${lesson.verse} என்ற பொக்கிஷ வசனத்தை உங்கள் இதயத்தில் வைத்திருங்கள்!`,
      visualBeat: 'holding glowing golden scroll happily',
      action: 'wave',
      emotion: 'joyful',
    },
    {
      headingEn: 'Ch 5 · Evening Prayer',
      headingTa: 'பகுதி 5 · இரவு ஜெபம்',
      narrationEn: `Tonight before closing your eyes, thank Jesus for walking beside you every single step.`,
      narrationTa: `இன்று இரவு தூங்கும் முன், ஒவ்வொரு அடியிலும் உங்களோடு நடக்கும் இயேசுவுக்கு நன்றி சொல்லுங்கள்.`,
      visualBeat: 'serene starry sky with gentle fireflies glowing',
      action: 'pray',
      emotion: 'peaceful',
    },
    {
      headingEn: 'Ch 5 · Joyful Goodbye',
      headingTa: 'பகுதி 5 · அன்பான விடை',
      narrationEn: lesson.endingEn,
      narrationTa: lesson.endingTa,
      visualBeat: 'cheerful goodbye wave with cute lamb bouncing happily',
      action: 'wave',
      emotion: 'joyful',
    },
  ];

  return scenes;
}
