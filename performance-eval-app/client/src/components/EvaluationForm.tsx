import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

// Inline types
interface Department {
    id: number;
    name: string;
}

interface QuestionWeight {
    id: number;
    questionId: number;
    employeeCategory: string;
    weight: number;
}

interface Question {
    id: number;
    text: string;
    categoryId: number;
    weights: QuestionWeight[];
}

interface Category {
    id: number;
    name: string;
    questions: Question[];
}

const EMPLOYEE_CATEGORIES = [
    { value: 'SMT', label: 'SMT' },
    { value: 'DIVISION_HEAD', label: 'Division Head' },
    { value: 'EMPLOYEE', label: 'Employee' },
];

const EvaluationForm = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const [departments, setDepartments] = useState<Department[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);

    const [selectedDept, setSelectedDept] = useState<string>('');
    const [employeeName, setEmployeeName] = useState<string>('');
    const [evaluateeRole, setEvaluateeRole] = useState<string>('');
    const [evaluatorName, setEvaluatorName] = useState<string>('');
    const [evaluatorRole, setEvaluatorRole] = useState<string>('');
    const [employeeCategory, setEmployeeCategory] = useState<string>('');
    const [division, setDivision] = useState<string>('');
    const [quarter, setQuarter] = useState<string>('');

    const [ratings, setRatings] = useState<Record<number, number>>({});
    const [scores, setScores] = useState<Record<number, number>>({});
    const [totalScore, setTotalScore] = useState<number>(0);
    const [percentile, setPercentile] = useState<number>(0);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/setup`);
                setDepartments(res.data.departments);
                setCategories(res.data.categories);
            } catch (err) {
                console.error('Failed to load setup data', err);
            }
        };
        fetchData();
    }, []);

    const getWeight = (questionId: number, category: string) => {
        for (const cat of categories) {
            const q = cat.questions.find((q) => q.id === questionId);
            if (q) {
                const w = q.weights.find((w) => w.employeeCategory === category);
                return w ? w.weight : 0;
            }
        }
        return 0;
    };

    const calculatePercentile = (score: number, category: string): number => {
        if (category === 'SMT') {
            if (score >= 23.445) return 90;
            if (score > 22.1425) return 85;
            if (score > 20.84) return 80;
            if (score > 19.5375) return 75;
            if (score > 18.235) return 70;
            return 0;
        } else if (category === 'DIVISION_HEAD') {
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

    const handleRatingChange = (questionId: number, rating: number) => {
        setRatings((prev) => ({ ...prev, [questionId]: rating }));
    };

    useEffect(() => {
        if (!employeeCategory) return;

        const newScores: Record<number, number> = {};
        let newTotal = 0;

        Object.entries(ratings).forEach(([qId, rating]) => {
            const weight = getWeight(parseInt(qId), employeeCategory);
            const score = rating * weight;
            newScores[parseInt(qId)] = score;
            newTotal += score;
        });

        setScores(newScores);
        setTotalScore(newTotal);
        setPercentile(calculatePercentile(newTotal, employeeCategory));
    }, [employeeCategory, ratings, categories]);

    const getCategoryTotal = (category: Category) => {
        return category.questions.reduce((sum, q) => {
            return sum + (scores[q.id] || 0);
        }, 0);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!employeeName || !evaluatorName || !employeeCategory) {
            alert('Please fill in all required fields');
            return;
        }

        const submission = {
            evaluateeName: employeeName,
            departmentId: parseInt(selectedDept),
            evaluatorName,
            employeeCategory,
            evaluatorRole,
            evaluateeRole,
            division,
            quarter,
            answers: Object.entries(ratings).map(([qId, rating]) => ({
                questionId: parseInt(qId),
                rating,
                score: scores[parseInt(qId)],
            })),
        };

        try {
            const res = await axios.post(`${API_URL}/api/evaluations`, submission);
            const employee = { name: employeeName, position: evaluateeRole, departmentId: parseInt(selectedDept) };
            navigate('/summary', { state: { evaluation: res.data, employee, categories } });
        } catch (err) {
            console.error('Submission failed', err);
            alert('Failed to submit evaluation');
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white shadow-lg rounded-lg my-10">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-3xl font-bold text-gray-800">Performance Evaluation</h1>
                <div className="flex items-center space-x-4">
                    <a
                        href="/admin"
                        className="text-sm text-indigo-600 hover:text-indigo-800 underline"
                    >
                        Admin Dashboard
                    </a>
                    <button
                        onClick={handleLogout}
                        className="text-sm text-red-600 hover:text-red-800 underline"
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* Instructions Section */}
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                <h3 className="text-lg font-bold text-blue-700 mb-2">መመሪያ</h3>
                <p className="text-sm text-blue-800 mb-2">
                    የስራ አፈጻጸም መጠይቅ ካታች በተቃመጡት 25 ጥያቄዎች ከ1 እስከ 5 መለኪያ ያለው ሲሆን መለኪያ ከዝቅተኛ እስከ ከፍተኛ የስራ አፍምን የመለከታል ከ22 እስከ 25 ያሉት ጥያቄዎች አሉታዊ የስራ አፈምን የሚለካ ነው።
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
                    <div>
                        <h4 className="font-bold">የደረጃ መለኪያ ለ ክፍል 1 - 4</h4>
                        <ul className="list-disc list-inside">
                            <li>1 - ብቁ አይደለም</li>
                            <li>2 - ከሚጠበቀው በታች</li>
                            <li>3 - እንደሚጠበቀው መጠን</li>
                            <li>4 - ከሚጠበቀው በላይ</li>
                            <li>5 - ለምሳሌ የሚሆን</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold">ለ ክፍል 5</h4>
                        <ul className="list-disc list-inside">
                            <li>1 - ሁልጊዜ</li>
                            <li>2 - በብዛት</li>
                            <li>3 - አልፎአልፎ</li>
                            <li>4 - አንዳንድ ጊዜ</li>
                            <li>5 - በጭራሽ</li>
                        </ul>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-gray-50 rounded-md">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Department</label>
                        <select
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                            value={selectedDept}
                            onChange={(e) => setSelectedDept(e.target.value)}
                            required
                        >
                            <option value="">Select Department</option>
                            {departments.map((d) => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Employee Name</label>
                        <input
                            type="text"
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                            value={employeeName}
                            onChange={(e) => setEmployeeName(e.target.value)}
                            disabled={!selectedDept}
                            placeholder="Enter employee name"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Division</label>
                        <input
                            type="text"
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                            value={division}
                            onChange={(e) => setDivision(e.target.value)}
                            placeholder="Division Name"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Employee Role</label>
                        <input
                            type="text"
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                            value={evaluateeRole}
                            onChange={(e) => setEvaluateeRole(e.target.value)}
                            placeholder="e.g. Software Engineer"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Evaluator Name</label>
                        <input
                            type="text"
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                            value={evaluatorName}
                            onChange={(e) => setEvaluatorName(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Evaluator Role</label>
                        <input
                            type="text"
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                            value={evaluatorRole}
                            onChange={(e) => setEvaluatorRole(e.target.value)}
                            placeholder="e.g. Team Lead"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Quarter (Fiscal Year)</label>
                        <select
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                            value={quarter}
                            onChange={(e) => setQuarter(e.target.value)}
                            required
                        >
                            <option value="">Select Quarter</option>
                            <option value="Q1">Q1 (Jul - Sep)</option>
                            <option value="Q2">Q2 (Oct - Dec)</option>
                            <option value="Q3">Q3 (Jan - Mar)</option>
                            <option value="Q4">Q4 (Apr - Jun)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Employee Category</label>
                        <div className="mt-2 space-x-4">
                            {EMPLOYEE_CATEGORIES.map((type) => (
                                <label key={type.value} className="inline-flex items-center">
                                    <input
                                        type="radio"
                                        className="form-radio text-indigo-600"
                                        name="employeeCategory"
                                        value={type.value}
                                        checked={employeeCategory === type.value}
                                        onChange={(e) => setEmployeeCategory(e.target.value)}
                                        required
                                    />
                                    <span className="ml-2">{type.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                {employeeCategory && (
                    <div className="space-y-8">
                        {categories.map((category) => (
                            <div key={category.id} className="border-t pt-4">
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-xl font-semibold text-indigo-700">{category.name}</h2>
                                    <div className="text-sm font-medium bg-indigo-50 px-3 py-1 rounded text-indigo-800">
                                        Category Total: {getCategoryTotal(category).toFixed(2)}
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    {category.questions.map((q) => (
                                        <div key={q.id} className="grid grid-cols-12 gap-4 items-center bg-gray-50 p-3 rounded">
                                            <div className="col-span-8">
                                                <p className="text-gray-800">{q.text}</p>
                                            </div>
                                            <div className="col-span-2">
                                                <select
                                                    className="w-full p-1 border rounded"
                                                    value={ratings[q.id] || ''}
                                                    onChange={(e) => handleRatingChange(q.id, parseInt(e.target.value))}
                                                    required
                                                >
                                                    <option value="">Rate</option>
                                                    {[1, 2, 3, 4, 5].map((r) => (
                                                        <option key={r} value={r}>{r}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="col-span-2 text-right font-mono font-medium text-gray-600">
                                                {scores[q.id] ? scores[q.id].toFixed(2) : '0.00'}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="sticky bottom-0 bg-white p-4 border-t shadow-lg flex justify-between items-center">
                    <div className="flex flex-col">
                        <div className="text-xl font-bold">
                            Total Score: <span className="text-indigo-600">{totalScore.toFixed(2)}</span>
                        </div>
                        <div className={`text-lg font-semibold ${percentile >= 70 ? 'text-green-600' : 'text-red-600'}`}>
                            {totalScore > 0 && (
                                <span>Percentile: {percentile > 0 ? `${percentile}%` : '< 70%'}</span>
                            )}
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 transition-colors"
                    >
                        Submit Evaluation
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EvaluationForm;
