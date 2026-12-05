import {
  OptionKey,
  OPTION_KEYS,
  ProjectSettings,
  QuizSlide,
} from '../types/quiz';

export const DEFAULT_SETTINGS: ProjectSettings = {
  title: 'Pakistan & World Quiz',
  aspectRatio: '9:16',
  theme: 'midnight',
  statementDuration: 4,
  optionDuration: 2,
  revealDuration: 2,
  soundEffects: true,
  exportFormat: 'mp4',
  exportResolution: '1080p',
  exportFps: 30,
};

export const DEFAULT_SLIDES: QuizSlide[] = [
  {
    id: 'slide-pakistan-capital',
    statement: 'What is the capital of Pakistan?',
    statementSeconds: 4,
    options: [
      {
        key: 'A',
        text: 'Islamabad',
        showTextWithImage: true,
        durationSeconds: 2,
      },
      {
        key: 'B',
        text: 'Karachi',
        showTextWithImage: true,
        durationSeconds: 2,
      },
      {
        key: 'C',
        text: 'Chiniot',
        showTextWithImage: true,
        durationSeconds: 2,
      },
      {
        key: 'D',
        text: 'Sahiwal',
        showTextWithImage: true,
        durationSeconds: 2,
      },
    ],
    correctKey: 'A',
    countdownSeconds: 5,
    revealSeconds: 2,
  },
  {
    id: 'slide-lahore-landmark',
    statement: 'Which historic landmark is located in Lahore?',
    statementSeconds: 4,
    options: [
      {
        key: 'A',
        text: 'Badshahi Mosque',
        imageUrl: '/src/assets/images/badshahi_mosque_1796475608314.jpg',
        showTextWithImage: true,
        durationSeconds: 2,
      },
      {
        key: 'B',
        text: 'Faisal Mosque',
        imageUrl: '/src/assets/images/faisal_mosque_1796475610429.jpg',
        showTextWithImage: true,
        durationSeconds: 2,
      },
      {
        key: 'C',
        text: 'Mazar-e-Quaid',
        imageUrl: '/src/assets/images/mazar_e_quaid_1796475608419.jpg',
        showTextWithImage: true,
        durationSeconds: 2,
      },
      {
        key: 'D',
        text: 'Eiffel Tower',
        imageUrl: '/src/assets/images/eiffel_tower_1796475608524.jpg',
        showTextWithImage: true,
        durationSeconds: 2,
      },
    ],
    correctKey: 'A',
    countdownSeconds: 5,
    revealSeconds: 2,
  },
  {
    id: 'slide-red-planet',
    statement: 'Which planet is known as the Red Planet?',
    statementSeconds: 4,
    options: [
      {
        key: 'A',
        text: 'Venus',
        showTextWithImage: true,
        durationSeconds: 2,
      },
      {
        key: 'B',
        text: 'Mars',
        showTextWithImage: true,
        durationSeconds: 2,
      },
      {
        key: 'C',
        text: 'Jupiter',
        showTextWithImage: true,
        durationSeconds: 2,
      },
      {
        key: 'D',
        text: 'Saturn',
        showTextWithImage: true,
        durationSeconds: 2,
      },
    ],
    correctKey: 'B',
    countdownSeconds: 5,
    revealSeconds: 2,
  },
];

export function createBlankSlide(
  indexNumber: number,
  defaults?: Pick<
    ProjectSettings,
    'statementDuration' | 'optionDuration' | 'revealDuration'
  >,
): QuizSlide {
  const statementSec = defaults?.statementDuration ?? DEFAULT_SETTINGS.statementDuration;
  const optionSec = defaults?.optionDuration ?? DEFAULT_SETTINGS.optionDuration;
  const revealSec = defaults?.revealDuration ?? DEFAULT_SETTINGS.revealDuration;

  const id = `slide-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const options = OPTION_KEYS.map((key: OptionKey) => ({
    key,
    text: '',
    showTextWithImage: true,
    durationSeconds: optionSec,
  }));

  return {
    id,
    statement: `Question ${indexNumber}: Write your statement here?`,
    statementSeconds: statementSec,
    options,
    correctKey: 'A',
    countdownSeconds: 5,
    revealSeconds: revealSec,
  };
}
