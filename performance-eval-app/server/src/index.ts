// @ts-nocheck
import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// GET /api/setup - Fetch all necessary data for the form
app.get('/api/setup', async (req, res) => {
    try {
        const [departments, employees, categories] = await Promise.all([
            prisma.department.findMany(),
            prisma.employee.findMany(),
            prisma.category.findMany({
                include: {
                    questions: {
                        include: {
                            weights: true,
                        },
                    },
                },
            }),
        ]);

        res.json({ departments, employees, categories });
    } catch (error) {
        console.error('Error fetching setup data:', error);
        res.status(500).json({ error: 'Failed to fetch setup data' });
    }
});

// POST /api/evaluations - Submit an evaluation
app.post('/api/evaluations', async (req, res) => {
    try {
        const { evaluateeId, evaluateeName, departmentId, evaluatorName, employeeCategory, evaluatorRole, evaluateeRole, division, quarter, answers } = req.body;

        // Calculate total score on backend as well for security/verification
        let totalScore = 0;
        const formattedAnswers = [];

        for (const ans of answers) {
            const question = await prisma.question.findUnique({
                where: { id: ans.questionId },
                include: { weights: true },
            });

            if (!question) continue;
            const weight = question.weights.find(w => w.employeeCategory === employeeCategory);
            const weightValue = weight ? weight.weight : 0;
            const score = ans.rating * weightValue;

            totalScore += score;
            formattedAnswers.push({
                questionId: ans.questionId,
                rating: ans.rating,
                score: score,
            });
        }

        // Helper to calculate percentile based on score and employee category
        const calculatePercentile = (score: number, type: string): number => {
            if (type === 'SMT') {
                if (score >= 23.445) return 90;
                if (score > 22.1425) return 85;
                if (score > 20.84) return 80;
                if (score > 19.5375) return 75;
                if (score > 18.235) return 70;
                return 0; // Below 70%
            } else if (type === 'DIVISION_HEAD') {
                if (score >= 22.73) return 90;
                if (score > 21.46) return 85;
                if (score > 20.20) return 80;
                if (score > 18.94) return 75;
                if (score > 17.68) return 70;
                return 0;
            } else { // EMPLOYEE
                if (score >= 21.87) return 90;
                if (score > 20.655) return 85;
                if (score > 19.44) return 80;
                if (score > 18.225) return 75;
                if (score > 17.01) return 70;
                return 0;
            }
        };

        const percentile = calculatePercentile(totalScore, employeeCategory);

        const evaluation = await prisma.evaluation.create({
            data: {
                evaluateeId: evaluateeId ? parseInt(evaluateeId) : null,
                evaluateeName: evaluateeName || '',
                departmentId: departmentId ? parseInt(departmentId) : 1,
                evaluatorName,
                employeeCategory,
                evaluatorRole: evaluatorRole || '',
                evaluateeRole: evaluateeRole || '',
                division: division || '',
                quarter: quarter || '',
                totalScore,
                percentile,
                answers: {
                    create: formattedAnswers,
                },
            },
            include: {
                answers: true,
            },
        });

        res.json(evaluation);
    } catch (error) {
        console.error('Error submitting evaluation:', error);
        res.status(500).json({ error: 'Failed to submit evaluation' });
    }
});

// GET /api/evaluations - Fetch all evaluations (for admin dashboard)
app.get('/api/evaluations', async (req, res) => {
    try {
        const evaluations = await prisma.evaluation.findMany({
            include: {
                evaluatee: {
                    include: {
                        department: true,
                    },
                },
                department: true,
                answers: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        res.json(evaluations);
    } catch (error) {
        console.error('Error fetching evaluations:', error);
        res.status(500).json({ error: 'Failed to fetch evaluations' });
    }
});

// DELETE /api/evaluations/:id - Delete an evaluation
app.delete('/api/evaluations/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // Delete answers first
        await prisma.evaluationAnswer.deleteMany({ where: { evaluationId: parseInt(id) } });
        // Delete evaluation
        await prisma.evaluation.delete({ where: { id: parseInt(id) } });
        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting evaluation:', error);
        res.status(500).json({ error: 'Failed to delete evaluation' });
    }
});

// GET /api/analytics - Fetch analytics data
app.get('/api/analytics', async (req, res) => {
    try {
        const evaluations = await prisma.evaluation.findMany({
            include: {
                evaluatee: {
                    include: {
                        department: true,
                    },
                },
                department: true,
            },
        });

        // Calculate average score by department
        const deptScores: Record<string, { total: number; count: number }> = {};
        evaluations.forEach((ev) => {
            const deptName = ev.department.name; // Use department directly from evaluation
            if (!deptScores[deptName]) {
                deptScores[deptName] = { total: 0, count: 0 };
            }
            deptScores[deptName].total += ev.totalScore;
            deptScores[deptName].count += 1;
        });

        const averageByDepartment = Object.entries(deptScores).map(([name, data]) => ({
            name,
            average: parseFloat((data.total / data.count).toFixed(2)),
            count: data.count,
        }));

        // Calculate average score by evaluator type
        const typeScores: Record<string, { total: number; count: number }> = {};
        evaluations.forEach((ev) => {
            const type = ev.evaluatorType;
            if (!typeScores[type]) {
                typeScores[type] = { total: 0, count: 0 };
            }
            typeScores[type].total += ev.totalScore;
            typeScores[type].count += 1;
        });

        const averageByEvaluatorType = Object.entries(typeScores).map(([name, data]) => ({
            name,
            average: parseFloat((data.total / data.count).toFixed(2)),
            count: data.count,
        }));

        // Calculate percentile distribution
        const distribution = {
            '> 90%': 0,
            '85% - 90%': 0,
            '80% - 85%': 0,
            '75% - 80%': 0,
            '70% - 75%': 0,
            '< 70%': 0,
        };

        evaluations.forEach((ev) => {
            if (ev.percentile >= 90) distribution['> 90%']++;
            else if (ev.percentile >= 85) distribution['85% - 90%']++;
            else if (ev.percentile >= 80) distribution['80% - 85%']++;
            else if (ev.percentile >= 75) distribution['75% - 80%']++;
            else if (ev.percentile >= 70) distribution['70% - 75%']++;
            else distribution['< 70%']++;
        });

        const percentileDistribution = Object.entries(distribution).map(([name, value]) => ({
            name,
            value,
        }));

        res.json({
            averageByDepartment,
            averageByEvaluatorType,
            percentileDistribution,
            totalEvaluations: evaluations.length,
        });
    } catch (error) {
        console.error('Error fetching analytics:', error);
        res.status(500).json({ error: 'Failed to fetch analytics' });
    }
});

// --- Admin Configuration Endpoints ---

// Departments
app.get('/api/departments', async (req, res) => {
    try {
        const departments = await prisma.department.findMany();
        res.json(departments);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch departments' });
    }
});

app.post('/api/departments', async (req, res) => {
    try {
        const { name } = req.body;
        const department = await prisma.department.create({ data: { name } });
        res.json(department);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create department' });
    }
});

app.put('/api/departments/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        const department = await prisma.department.update({
            where: { id: parseInt(id) },
            data: { name },
        });
        res.json(department);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update department' });
    }
});

app.delete('/api/departments/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.department.delete({ where: { id: parseInt(id) } });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete department' });
    }
});

// Categories
app.post('/api/categories', async (req, res) => {
    try {
        const { name } = req.body;
        const category = await prisma.category.create({ data: { name } });
        res.json(category);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create category' });
    }
});

app.delete('/api/categories/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const categoryId = parseInt(id);

        // Find questions in this category
        const questions = await prisma.question.findMany({ where: { categoryId } });

        for (const q of questions) {
            // Delete weights and answers for each question
            await prisma.questionWeight.deleteMany({ where: { questionId: q.id } });
            await prisma.evaluationAnswer.deleteMany({ where: { questionId: q.id } });
            await prisma.question.delete({ where: { id: q.id } });
        }

        await prisma.category.delete({ where: { id: categoryId } });
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to delete category' });
    }
});

// Questions
app.get('/api/questions', async (req, res) => {
    try {
        const questions = await prisma.question.findMany({
            include: {
                category: true,
                weights: true,
            },
        });
        res.json(questions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch questions' });
    }
});

app.post('/api/questions', async (req, res) => {
    try {
        const { text, categoryId, weights } = req.body;
        // weights is expected to be an array of { evaluatorType, weight }

        const question = await prisma.question.create({
            data: {
                text,
                categoryId: parseInt(categoryId),
                weights: {
                    create: weights,
                },
            },
            include: { weights: true },
        });
        res.json(question);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create question' });
    }
});

app.put('/api/questions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { text, weights } = req.body; // weights: { evaluatorType: weight }[]

        // Update text
        const question = await prisma.question.update({
            where: { id: parseInt(id) },
            data: { text },
        });

        // Update weights if provided
        if (weights && Array.isArray(weights)) {
            for (const w of weights) {
                // Upsert weight for each type
                const existing = await prisma.questionWeight.findFirst({
                    where: { questionId: parseInt(id), evaluatorType: w.evaluatorType }
                });

                if (existing) {
                    await prisma.questionWeight.update({
                        where: { id: existing.id },
                        data: { weight: w.weight }
                    });
                } else {
                    await prisma.questionWeight.create({
                        data: {
                            questionId: parseInt(id),
                            evaluatorType: w.evaluatorType,
                            weight: w.weight
                        }
                    });
                }
            }
        }

        res.json(question);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update question' });
    }
});

app.delete('/api/questions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // Delete weights first
        await prisma.questionWeight.deleteMany({ where: { questionId: parseInt(id) } });
        // Delete answers associated with this question to prevent foreign key constraint error
        await prisma.evaluationAnswer.deleteMany({ where: { questionId: parseInt(id) } });
        await prisma.question.delete({ where: { id: parseInt(id) } });
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to delete question' });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
