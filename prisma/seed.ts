// Fills a dev database with sample people so the Everyone page has
// something to show. Run with `pnpm exec prisma db seed`. Never run it
// against prod: it deletes every response first.
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { env } from '../src/lib/env';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
});

type Sample = [
  name: string,
  emoji: string,
  country: string,
  picks: Record<string, [title: string, why?: string]>,
];

const SAMPLES: Sample[] = [
  [
    'Maya',
    '🍿',
    'SE',
    {
      movie: ['Sinners', 'Saw it twice in one week.'],
      album: ['Lux by Rosalía'],
      podcast: [
        'Search Engine: Why is it so hard to make friends?',
        'Sent it to four people.',
      ],
      wildcard: ['Learning to make bagels', 'Bad at it. Still happy.'],
    },
  ],
  [
    'Dev',
    '🐼',
    'FI',
    {
      movie: ['Sinners'],
      song: ['Manchild', 'Gym song of the year'],
      book: ['Intermezzo'],
      tv: ['The Pitt', 'Felt like a real hospital'],
    },
  ],
  [
    'Grandma Jo',
    '🦊',
    'US',
    {
      book: ['The Correspondent', 'Made me write letters again.'],
      tv: ['The Pitt'],
      wildcard: ["The library's Tuesday puzzle club"],
    },
  ],
  [
    'Sam',
    '🍜',
    'SE',
    {
      album: ['Lux by Rosalía', "Didn't understand a word, loved all of it."],
      podcast: ['The Rest Is History: the Titanic series'],
      movie: ['One Battle After Another'],
    },
  ],
  [
    'Lea',
    '🐝',
    'FI',
    {
      movie: ['Sentimental Value', 'Quiet and devastating.'],
      song: ['Abracadabra'],
      wildcard: ['Night train to Vienna', 'Best sleep of the year somehow'],
    },
  ],
  [
    'Theo',
    '🪴',
    'US',
    {
      tv: ['Severance S2'],
      album: ['Lux by Rosalía'],
      podcast: ['Hard Fork: the robot episode'],
    },
  ],
  [
    'Priya',
    '🌙',
    'US',
    {
      movie: ['Sinners', 'The juke joint scene.'],
      book: ['James', 'Read it on a beach in one sitting.'],
      song: ['Manchild'],
    },
  ],
  [
    'Kenji',
    '🦄',
    'SE',
    {
      wildcard: ['Running a half marathon', 'First one!'],
      tv: ['The Pitt'],
      album: ['Ants From Up There (late to it)'],
    },
  ],
  [
    'Ana',
    '🎸',
    'FI',
    {
      movie: ['The Secret Agent', 'Proud of this one.'],
      song: ['Abracadabra'],
      book: ['Intermezzo'],
    },
  ],
  [
    'Uncle Rob',
    '🍋',
    'US',
    {
      podcast: ['Search Engine: Why is it so hard to make friends?'],
      wildcard: ['Smoked brisket, attempt #7', 'Finally.'],
    },
  ],
  [
    'Elin',
    '🐧',
    'SE',
    {
      album: ['Lux by Rosalía', 'On repeat all spring.'],
      book: ['The Correspondent'],
    },
  ],
  [
    'Aino',
    '🎲',
    'FI',
    {
      tv: ['The Pitt'],
      song: ['Abracadabra'],
      wildcard: ['Sauna every Sunday', 'Non-negotiable now.'],
    },
  ],
  ['Oskar', '🌮', 'SE', { movie: ['Sentimental Value'] }],
  [
    'Mia',
    '🛼',
    'US',
    {
      podcast: ['Hard Fork: the robot episode'],
      book: ['James'],
      movie: ['Sinners'],
      album: ['GNX'],
    },
  ],
  [
    'Ville',
    '🍩',
    'FI',
    {
      song: ['Manchild'],
      wildcard: ['Cross-country skiing', 'Finally learned properly.'],
    },
  ],
  [
    'Aunt Carol',
    '🪐',
    'US',
    { tv: ['Severance S2', 'I need to talk about it with someone.'] },
  ],
  [
    'Frida',
    '🐳',
    'SE',
    {
      movie: ['One Battle After Another'],
      podcast: ['The Rest Is History: the Titanic series'],
      book: ['Intermezzo'],
    },
  ],
  [
    'Noah',
    '🌈',
    'US',
    {
      wildcard: ['Pickleball', 'Fine, I get it now.'],
      album: ['Ants From Up There'],
    },
  ],
  [
    'Siiri',
    '🥐',
    'FI',
    {
      book: ['James'],
      tv: ['The Pitt'],
      song: ['Abracadabra'],
      movie: ['Sinners'],
      album: ['Lux by Rosalía'],
    },
  ],
];

const main = async () => {
  if (env.NODE_ENV !== 'development') {
    throw new Error(
      `Refusing to seed: NODE_ENV is ${env.NODE_ENV}. The seed deletes every response, so it only runs in development.`,
    );
  }

  await prisma.response.deleteMany();

  // One at a time so createdAt (and so bubble colors) follow this order
  for (const [name, emoji, country, picks] of SAMPLES) {
    await prisma.response.create({
      data: {
        name,
        emoji,
        country,
        picks: Object.fromEntries(
          Object.entries(picks).map(([category, [title, why = '']]) => [
            category,
            { title, why },
          ]),
        ),
      },
    });
  }

  console.log(`Seeded ${SAMPLES.length} sample responses`);
};

main().finally(() => prisma.$disconnect());
