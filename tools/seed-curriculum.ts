import { db } from "../src/lib/db";
import { gradeLevels, subjects } from "../src/lib/db/schema";

const FOLKESKOLE_GRADES = Array.from({ length: 10 }, (_, i) => ({
  key: String(i),
  stage: "folkeskole" as const,
  displayNameDa: `${i}. klasse`,
  sortOrder: i,
}));

const GYMNASIUM_GRADES = [1, 2, 3].map((n) => ({
  key: `gym${n}`,
  stage: "gymnasium" as const,
  displayNameDa: `${n}.g`,
  sortOrder: 10 + n,
}));

const SUBJECTS = [{ slug: "matematik", displayNameDa: "Matematik" }];

async function main() {
  await db
    .insert(gradeLevels)
    .values([...FOLKESKOLE_GRADES, ...GYMNASIUM_GRADES])
    .onConflictDoNothing({ target: gradeLevels.key });

  await db
    .insert(subjects)
    .values(SUBJECTS)
    .onConflictDoNothing({ target: subjects.slug });

  console.log("Seeded curriculum: grade levels + subjects.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
