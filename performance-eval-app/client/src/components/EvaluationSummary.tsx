import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';

// Inline types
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

interface Employee {
    id: number;
    name: string;
    position: string;
    departmentId: number;
    department?: { name: string };
}

interface EvaluationAnswer {
    questionId: number;
    rating: number;
    score: number;
}

interface EvaluationResult {
    id: number;
    evaluateeId: number;
    evaluatorName: string;
    employeeCategory: string;
    evaluatorRole: string;
    evaluateeRole: string;
    division: string;
    quarter: string;
    totalScore: number;
    percentile: number;
    createdAt: string;
    answers: EvaluationAnswer[];
}

interface LocationState {
    evaluation: EvaluationResult;
    employee: Employee;
    categories: Category[];
}

const EvaluationSummary = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const state = location.state as LocationState;

    if (!state) {
        return <div className="p-10 text-center">No evaluation data found.</div>;
    }

    const { evaluation, employee, categories } = state;

    const handlePrint = () => {
        window.print();
    };

    const getCategoryTotal = (category: Category) => {
        return category.questions.reduce((sum, q) => {
            const answer = evaluation.answers.find((a) => a.questionId === q.id);
            return sum + (answer ? answer.score : 0);
        }, 0);
    };

    const getPerformanceRating = (percentile: number) => {
        if (percentile >= 90) return 'Outstanding';
        if (percentile >= 85) return 'Exceeds Expectation';
        if (percentile >= 80) return 'Meets Expectation';
        if (percentile >= 75) return 'Needs Improvement';
        return 'Unsatisfactory';
    };

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white shadow-lg rounded-lg my-10">
            <div className="flex justify-between items-center mb-8 print:hidden">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center text-gray-600 hover:text-indigo-600"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
                </button>
                <h1 className="text-3xl font-bold text-gray-800">Evaluation Summary</h1>
                <button
                    onClick={handlePrint}
                    className="flex items-center bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    <Printer className="w-4 h-4 mr-2" /> Print
                </button>
            </div>

            {/* Print Header */}
            <div className="hidden print:block text-center mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Bethzatha Health Services PLC</h1>
                <h2 className="text-xl font-semibold text-gray-800 mt-2">
                    {evaluation.quarter} Quarter Performance Evaluation Report 2025/26 GC
                </h2>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg mb-8">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-sm text-gray-500">Employee</p>
                        <p className="font-semibold text-lg">{employee.name}</p>
                        <p className="text-gray-600">{evaluation.evaluateeRole || employee.position}</p>
                        <p className="text-sm text-gray-500 mt-1">
                            Department: {employee.department?.name || employee.departmentId}
                        </p>
                        <p className="text-sm text-gray-500">Division: {evaluation.division || 'N/A'}</p>
                    </div>

                    <div className="text-right">
                        <p className="text-sm text-gray-500">Evaluator</p>
                        <p className="font-semibold text-lg">{evaluation.evaluatorName}</p>
                        <p className="text-gray-600">{evaluation.evaluatorRole}</p>
                        <p className="text-sm text-gray-500 mt-1">{evaluation.employeeCategory}</p>
                        <p className="text-sm font-bold text-indigo-600 mt-2">Quarter: {evaluation.quarter}</p>
                        <p className="text-xs text-gray-400 mt-1">Date: {new Date(evaluation.createdAt).toLocaleString()}</p>
                    </div>
                </div>
                <div className="mt-6 pt-6 border-t border-gray-200 flex justify-around text-center">
                    <div>
                        <p className="text-sm text-gray-500 uppercase tracking-wide">Total Score</p>
                        <p className="text-5xl font-bold text-indigo-600">{evaluation.totalScore.toFixed(2)}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 uppercase tracking-wide">Percentile</p>
                        <p className={`text-5xl font-bold ${evaluation.percentile >= 80 ? 'text-green-600' :
                            evaluation.percentile >= 75 ? 'text-yellow-600' :
                                'text-red-600'}`}>
                            {evaluation.percentile.toFixed(1)}%
                        </p>
                        <p className="text-lg font-medium text-gray-700 mt-2">
                            {getPerformanceRating(evaluation.percentile)}
                        </p>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {categories.map((category) => (
                    <div key={category.id}>
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="text-lg font-semibold text-gray-700">{category.name}</h3>
                            <span className="text-sm font-medium bg-gray-100 px-2 py-1 rounded">
                                Total: {getCategoryTotal(category).toFixed(2)}
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Question</th>
                                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Rating</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {category.questions.map((q) => {
                                        const answer = evaluation.answers.find((a) => a.questionId === q.id);
                                        return (
                                            <tr key={q.id}>
                                                <td className="px-6 py-4 text-sm text-gray-900">{q.text}</td>
                                                <td className="px-6 py-4 text-sm text-gray-900 text-center">{answer?.rating}</td>
                                                <td className="px-6 py-4 text-sm text-gray-900 text-right font-mono">{answer?.score.toFixed(2)}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))}
            </div>

            {/* Signature Section */}
            <div className="mt-12 pt-8 border-t-2 border-gray-300">
                <h2 className="text-xl font-bold mb-6 text-gray-800">SIGNATURES</h2>
                <div className="grid grid-cols-2 gap-8">
                    <div>
                        <p className="text-sm font-medium text-gray-700 mb-2">Evaluator:</p>
                        <div className="mt-8 border-b-2 border-gray-400 w-full"></div>
                        <p className="text-xs text-gray-600 mt-1">Signature</p>
                        <div className="mt-6 border-b-2 border-gray-400 w-full"></div>
                        <p className="text-xs text-gray-600 mt-1">Date</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-700 mb-2">Employee:</p>
                        <div className="mt-8 border-b-2 border-gray-400 w-full"></div>
                        <p className="text-xs text-gray-600 mt-1">Signature</p>
                        <div className="mt-6 border-b-2 border-gray-400 w-full"></div>
                        <p className="text-xs text-gray-600 mt-1">Date</p>
                    </div>
                </div>
            </div>

            {/* Remarks Section */}
            <div className="mt-8 mb-8">
                <h2 className="text-xl font-bold mb-4 text-gray-800">REMARKS / COMMENTS</h2>
                <div className="border-2 border-gray-300 rounded p-4 min-h-[120px] bg-gray-50">
                    <p className="text-sm text-gray-400 italic">Space for additional comments or remarks...</p>
                </div>
            </div>
        </div>
    );
};

export default EvaluationSummary;

