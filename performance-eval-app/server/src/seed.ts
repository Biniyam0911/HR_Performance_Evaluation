// @ts-nocheck
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const CATEGORIES = [
    'Part 1',
    'Part 2',
    'Part 3',
    'Part 4',
    'Part 5',
];

const QUESTIONS_BY_CATEGORY = {
    'Part 1': [
        'ስራንበጥራትየማከናወንብቃት',
        'ስራንአቅዶ፤ አደራጅቶ፤ በቅደምተከትልየመከዋንችሎታ',
        'ስራንበተሳካሁኔታየመተግበርእናግብየማሳካትአቅም',
        'ከፍተኝአስፈላጊነትላላቸውየስራተግባራትቅድሚያበመስጠትስራንማከናወን',
        'ስራንየሰአትእና የ ንብረትብክነትሳየኖርበተገቢውመንገድመጨረስ',
    ],
    'Part 2': [
        'በግልተነሳሽነትእድሎችንለይቶየመጠቀምችሎታ',
        'የማሻሻያአስተያየቶችንወይምግብረመልሶችንየመቀባልሁኔታ',
        'ከስራባልደረቦችጋርበትብብርየመስራትችሎት',
        'ሀሳብንግልዕእናትክክለኛበሆነመንገድየማብራራትችሎታ',
    ],
    'Part 3': [
        'ተጠያቂነትንእናተዓማኒነትንበሚያሞላመልኩስራንበሃላፊነትየመወጣትችሎታ',
        'ደንበኞችንእናህመማንንማእከልእናሰብዓዊነትበተላበሰመልኩአገልግሎትየመስጠትችሎታ',
        'አዳዲስሀሳቦችየማመጨትእናአዳዲስየስራአፈጻፅምሂደቶችንየመከተልብቃት',
        'ስራተኛውከባድእናአስቸጋሪየስራሃላፊነቶችየመውሰድፍላጎት',
    ],
    'Part 4': [
        'የስራጫናንእናተግዳሮቶችንበአግባብየመውጣትአቅም',
        'ላልተለመዱእናአስቸጋሪለሆኑየስራሁኔታዋችአዳዲስሃሳቦችንበመጠቀምችግሮችንየመፍታትልምድ',
        'ላስራየሚያስፈልጉእውቀቶችያለማቆረጠጥበማዳበርራስንከጊዜውጋርየማራመድብቃት',
        'የስራንክህሎትንያለማቆረጥየማሻሻልፍላጎት',
        'በስራላይግራየሚያጋቡእናለመገመትየሚያስቸግሩሁኔታዎችሲያጋጥሙ፤ የሁኔታውንመልክእናይዘትበሚመጥንአግባብተገቢውንምላሽየመስጠትአቅም',
        'የስራግብአቅጣጫለውጥአስፈላጊሆኖሲገኝ፤ ሁኔታዎችሲያጋጥሙየሁኔታዎችመልክእናይዘትበሚመጥንአግባብተገቢውንምላሽየመስጠትአቅም',
        'በሁሉምየስራተያያዥውሳኔዎችእናመስተጋብሮችውስጥኣለማዳላትንእናከፍተኛስነምግባራዊችደረጃዎችንማክበር',
        'የታማሚመረጃጥብቅሚስጥራዊነትመጠበቅእናሁሉንምየግልመረጃዎችንእናመረጃጥበቃፖሊሲዎችየመከተልብቃት',
    ],
    'Part 5': [
        'ስለስራበተደጋጋሚጨለምተኛነትእናቅሬታንየማብዛትዝንባሌ',
        'መመሪያናህጎችንበመጣስድርጅቱንየሚጎዳተግባራትላይየመሳተፍዝንባሌ',
        'የቅርብአለቃወይምየስራባልደረባጋርግጭትውስጥመግባትእንዲሁምጉዳትየማድረስዝንባሌ',
        'በስራላይሆንብሎጠፋትየመፈዕምእናእንዲበደልየማድረግዝንባሌ',
    ],
};

// Weights calculated based on user's percentages
// Part 1: SMT 0.33, Division Head 0.25, Employee 0.18 (per question, 5 questions)
// Part 2: SMT 0.17, Division Head 0.21, Employee 0.21 (per question, 4 questions)
// Part 3: SMT 0.17, Division Head 0.20, Employee 0.23 (per question, 4 questions)
// Part 4: SMT 0.21, Division Head 0.19, Employee 0.17 (per question, 8 questions)
// Part 5: SMT 0.13, Division Head 0.16, Employee 0.21 (per question, 4 questions)
const QUESTION_WEIGHTS = {
    'Part 1': {
        'ስራንበጥራትየማከናወንብቃት': { SMT: 0.33, DIVISION_HEAD: 0.25, EMPLOYEE: 0.18 },
        'ስራንአቅዶ፤ አደራጅቶ፤ በቅደምተከትልየመከዋንችሎታ': { SMT: 0.33, DIVISION_HEAD: 0.25, EMPLOYEE: 0.18 },
        'ስራንበተሳካሁኔታየመተግበርእናግብየማሳካትአቅም': { SMT: 0.33, DIVISION_HEAD: 0.25, EMPLOYEE: 0.18 },
        'ከፍተኝአስፈላጊነትላላቸውየስራተግባራትቅድሚያበመስጠትስራንማከናወን': { SMT: 0.33, DIVISION_HEAD: 0.25, EMPLOYEE: 0.18 },
        'ስራንየሰአትእና የ ንብረትብክነትሳየኖርበተገቢውመንገድመጨረስ': { SMT: 0.33, DIVISION_HEAD: 0.25, EMPLOYEE: 0.18 },
    },
    'Part 2': {
        'በግልተነሳሽነትእድሎችንለይቶየመጠቀምችሎታ': { SMT: 0.17, DIVISION_HEAD: 0.21, EMPLOYEE: 0.21 },
        'የማሻሻያአስተያየቶችንወይምግብረመልሶችንየመቀባልሁኔታ': { SMT: 0.17, DIVISION_HEAD: 0.21, EMPLOYEE: 0.21 },
        'ከስራባልደረቦችጋርበትብብርየመስራትችሎት': { SMT: 0.17, DIVISION_HEAD: 0.21, EMPLOYEE: 0.21 },
        'ሀሳብንግልዕእናትክክለኛበሆነመንገድየማብራራትችሎታ': { SMT: 0.17, DIVISION_HEAD: 0.21, EMPLOYEE: 0.21 },
    },
    'Part 3': {
        'ተጠያቂነትንእናተዓማኒነትንበሚያሞላመልኩስራንበሃላፊነትየመወጣትችሎታ': { SMT: 0.17, DIVISION_HEAD: 0.20, EMPLOYEE: 0.23 },
        'ደንበኞችንእናህመማንንማእከልእናሰብዓዊነትበተላበሰመልኩአገልግሎትየመስጠትችሎታ': { SMT: 0.17, DIVISION_HEAD: 0.20, EMPLOYEE: 0.23 },
        'አዳዲስሀሳቦችየማመጨትእናአዳዲስየስራአፈጻፅምሂደቶችንየመከተልብቃት': { SMT: 0.17, DIVISION_HEAD: 0.20, EMPLOYEE: 0.23 },
        'ስራተኛውከባድእናአስቸጋሪየስራሃላፊነቶችየመውሰድፍላጎት': { SMT: 0.17, DIVISION_HEAD: 0.20, EMPLOYEE: 0.23 },
    },
    'Part 4': {
        'የስራጫናንእናተግዳሮቶችንበአግባብየመውጣትአቅም': { SMT: 0.21, DIVISION_HEAD: 0.19, EMPLOYEE: 0.17 },
        'ላልተለመዱእናአስቸጋሪለሆኑየስራሁኔታዋችአዳዲስሃሳቦችንበመጠቀምችግሮችንየመፍታትልምድ': { SMT: 0.21, DIVISION_HEAD: 0.19, EMPLOYEE: 0.17 },
        'ላስራየሚያስፈልጉእውቀቶችያለማቆረጠጥበማዳበርራስንከጊዜውጋርየማራመድብቃት': { SMT: 0.21, DIVISION_HEAD: 0.19, EMPLOYEE: 0.17 },
        'የስራንክህሎትንያለማቆረጥየማሻሻልፍላጎት': { SMT: 0.21, DIVISION_HEAD: 0.19, EMPLOYEE: 0.17 },
        'በስራላይግራየሚያጋቡእናለመገመትየሚያስቸግሩሁኔታዎችሲያጋጥሙ፤ የሁኔታውንመልክእናይዘትበሚመጥንአግባብተገቢውንምላሽየመስጠትአቅም': { SMT: 0.21, DIVISION_HEAD: 0.19, EMPLOYEE: 0.17 },
        'የስራግብአቅጣጫለውጥአስፈላጊሆኖሲገኝ፤ ሁኔታዎችሲያጋጥሙየሁኔታዎችመልክእናይዘትበሚመጥንአግባብተገቢውንምላሽየመስጠትአቅም': { SMT: 0.21, DIVISION_HEAD: 0.19, EMPLOYEE: 0.17 },
        'በሁሉምየስራተያያዥውሳኔዎችእናመስተጋብሮችውስጥኣለማዳላትንእናከፍተኛስነምግባራዊችደረጃዎችንማክበር': { SMT: 0.21, DIVISION_HEAD: 0.19, EMPLOYEE: 0.17 },
        'የታማሚመረጃጥብቅሚስጥራዊነትመጠበቅእናሁሉንምየግልመረጃዎችንእናመረጃጥበቃፖሊሲዎችየመከተልብቃት': { SMT: 0.21, DIVISION_HEAD: 0.19, EMPLOYEE: 0.17 },
    },
    'Part 5': {
        'ስለስራበተደጋጋሚጨለምተኛነትእናቅሬታንየማብዛትዝንባሌ': { SMT: 0.13, DIVISION_HEAD: 0.16, EMPLOYEE: 0.21 },
        'መመሪያናህጎችንበመጣስድርጅቱንየሚጎዳተግባራትላይየመሳተፍዝንባሌ': { SMT: 0.13, DIVISION_HEAD: 0.16, EMPLOYEE: 0.21 },
        'የቅርብአለቃወይምየስራባልደረባጋርግጭትውስጥመግባትእንዲሁምጉዳትየማድረስዝንባሌ': { SMT: 0.13, DIVISION_HEAD: 0.16, EMPLOYEE: 0.21 },
        'በስራላይሆንብሎጠፋትየመፈዕምእናእንዲበደልየማድረግዝንባሌ': { SMT: 0.13, DIVISION_HEAD: 0.16, EMPLOYEE: 0.21 },
    },
};

const EMPLOYEE_CATEGORIES = ['SMT', 'DIVISION_HEAD', 'EMPLOYEE'];

async function main() {
    console.log('Seeding database...');

    // 1. Departments
    const departments = ['IT', 'HR', 'Finance', 'Sales', 'Operations'];
    for (const dept of departments) {
        await prisma.department.create({ data: { name: dept } });
    }
    console.log('Departments seeded.');

    // 2. Employees
    const deptIds = await prisma.department.findMany();
    const employees = [
        { name: 'John Doe', position: 'Software Engineer', dept: 'IT' },
        { name: 'Jane Smith', position: 'HR Manager', dept: 'HR' },
        { name: 'Bob Johnson', position: 'Accountant', dept: 'Finance' },
        { name: 'Alice Brown', position: 'Sales Rep', dept: 'Sales' },
        { name: 'Charlie Davis', position: 'Ops Manager', dept: 'Operations' },
    ];

    for (const emp of employees) {
        const dept = deptIds.find((d) => d.name === emp.dept);
        if (dept) {
            await prisma.employee.create({
                data: {
                    name: emp.name,
                    position: emp.position,
                    departmentId: dept.id,
                },
            });
        }
    }
    console.log('Employees seeded.');

    // 3. Categories, Questions, Weights
    for (const catName of CATEGORIES) {
        const category = await prisma.category.create({ data: { name: catName } });

        // @ts-ignore
        const questions = QUESTIONS_BY_CATEGORY[catName];
        for (const qText of questions) {
            const question = await prisma.question.create({
                data: {
                    text: qText,
                    categoryId: category.id,
                },
            });

            // Create weights for each employee category
            for (const category of EMPLOYEE_CATEGORIES) {
                // @ts-ignore
                const weight = QUESTION_WEIGHTS[catName][qText][category];
                await prisma.questionWeight.create({
                    data: {
                        questionId: question.id,
                        employeeCategory: category,
                        weight: weight,
                    },
                });
            }
        }
    }
    console.log('Categories, Questions, and Weights seeded.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
