/**
 * Script to insert lessons and modules from CSV files
 * Run with: npx ts-node scripts/insert-lessons-modules.ts
 */

import * as fs from 'fs';
import * as path from 'path';
import { prisma } from '../src/lib/prisma';

interface ModuleRow {
  id: string;
  name: string;
  timing: string;
  icon: string;
  color: string;
  order: string;
  createdAt: string;
  updatedAt: string;
}

interface LessonRow {
  id: string;
  moduleId: string;
  title: string;
  subheading: string;
  slides: string;
  order: string;
  createdAt: string;
  updatedAt: string;
}

function parseCSV<T>(content: string): T[] {
  const lines = content.trim().split('\n');
  const headers = lines[0]!.split(',');
  const rows: T[] = [];

  for (let i = 1; i < lines.length; i++) {
    const row: Record<string, string> = {};
    const values: string[] = [];
    let current = '';
    let inQuotes = false;
    const line = lines[i]!;

    for (let j = 0; j < line.length; j++) {
      const char = line[j]!;
      const nextChar = line[j + 1];

      if (char === '"' && !inQuotes) {
        // Start of quoted field
        inQuotes = true;
      } else if (char === '"' && inQuotes && nextChar === '"') {
        // Escaped quote "" -> add single quote and skip next
        current += '"';
        j++;
      } else if (char === '"' && inQuotes) {
        // End of quoted field
        inQuotes = false;
      } else if (char === ',' && !inQuotes) {
        values.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current);

    headers.forEach((header, idx) => {
      row[header] = values[idx] || '';
    });
    rows.push(row as T);
  }

  return rows;
}

async function main() {
  console.log('📥 Inserting lessons and modules from CSV files...\n');

  // Read CSV files
  const modulesCSV = fs.readFileSync(
    path.join(__dirname, '../modules_rows.csv'),
    'utf-8'
  );
  const lessonsCSV = fs.readFileSync(
    path.join(__dirname, '../lessons_rows.csv'),
    'utf-8'
  );

  const modules = parseCSV<ModuleRow>(modulesCSV);
  const lessons = parseCSV<LessonRow>(lessonsCSV);

  try {
    // Insert modules first (lessons have foreign key to modules)
    console.log(`Inserting ${modules.length} modules...`);
    for (const mod of modules) {
      await prisma.module.upsert({
        where: { id: mod.id },
        update: {},
        create: {
          id: mod.id,
          name: mod.name,
          timing: mod.timing,
          icon: mod.icon,
          color: mod.color,
          order: parseInt(mod.order, 10),
        },
      });
    }
    console.log('  ✅ Modules inserted\n');

    // Insert lessons
    console.log(`Inserting ${lessons.length} lessons...`);
    for (const lesson of lessons) {
      const slides = JSON.parse(lesson.slides);

      await prisma.lesson.upsert({
        where: { id: lesson.id },
        update: {},
        create: {
          id: lesson.id,
          moduleId: lesson.moduleId,
          title: lesson.title,
          subheading: lesson.subheading,
          slides: slides,
          order: parseInt(lesson.order, 10),
        },
      });
    }
    console.log('  ✅ Lessons inserted\n');

    // Verify counts
    const moduleCount = await prisma.module.count();
    const lessonCount = await prisma.lesson.count();

    console.log('=========================================');
    console.log('📊 Summary');
    console.log('=========================================');
    console.log(`Modules: ${moduleCount}`);
    console.log(`Lessons: ${lessonCount}`);
    console.log('\n✅ Done!');
  } catch (error) {
    console.error('❌ Error inserting data:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error('Script failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
