import * as fs from 'fs';
import * as path from 'path';
import { prisma } from '../src/lib/prisma';

interface Slide {
  index: number;
  headline: string;
  body: string;
  options?: string[];
}

interface LessonData {
  title: string;
  subheading: string;
  slides: Slide[];
}

interface ModuleData {
  name: string;
  timing: string;
  icon: string;
  color: string;
  lessons: LessonData[];
}

interface ModulesJson {
  modules: ModuleData[];
}

async function main() {
  console.log('Starting seed...');

  // Read modules.json
  const modulesPath = path.join(__dirname, '../content/modules.json');
  const modulesJson: ModulesJson = JSON.parse(fs.readFileSync(modulesPath, 'utf-8'));

  // Clear existing data
  console.log('Clearing existing modules and lessons...');
  await prisma.userLessonProgress.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();

  // Insert modules and lessons
  for (let moduleIndex = 0; moduleIndex < modulesJson.modules.length; moduleIndex++) {
    const moduleData = modulesJson.modules[moduleIndex];

    console.log(`Creating module: ${moduleData.name}`);

    const module = await prisma.module.create({
      data: {
        name: moduleData.name,
        timing: moduleData.timing,
        icon: moduleData.icon,
        color: moduleData.color,
        order: moduleIndex,
      },
    });

    // Create lessons for this module
    for (let lessonIndex = 0; lessonIndex < moduleData.lessons.length; lessonIndex++) {
      const lessonData = moduleData.lessons[lessonIndex];

      console.log(`  Creating lesson: ${lessonData.title}`);

      await prisma.lesson.create({
        data: {
          moduleId: module.id,
          title: lessonData.title,
          subheading: lessonData.subheading,
          slides: lessonData.slides,
          order: lessonIndex,
        },
      });
    }
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
